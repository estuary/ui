/* eslint-disable no-await-in-loop */
import type {
    ProtocolReadResponse,
    ProtocolStatus,
} from 'data-plane-gateway/types/gen/broker/protocol/broker';
import type {
    JournalByteRange,
    JournalRecord,
    LoadDocumentsProps,
    LoadDocumentsResponse,
} from 'src/hooks/journals/types';

import { parseJournalDocuments } from 'data-plane-gateway';

import { logRocketConsole, logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { INCREMENT, MAX_DOCUMENT_SIZE } from 'src/utils/dataPlane-utils';
import { journalStatusIsError } from 'src/utils/misc-utils';

// Gazette packs message flags into the low 10 bits of a v1 UUID's clock-sequence
// field, which is the fourth hyphen-delimited group. ACK_TXN marks a document as
// the acknowledgement of a committed transaction: runtime bookkeeping rather than
// collection data, so it should not be shown to users.
//
// The flag is what we test because the acknowledgement body differs by runtime
// version. Runtime v1 writes the collection's ack template, `{"_meta":{"uuid":...,
// "ack":true}}`, while runtime v2 writes `{"_meta":{"uuid":...},"is_ack":true,...}`.
// Only the UUID is common to both, and `is_ack` sits in the user's own namespace
// where a real document could legitimately carry it.
//
// See `build` and `parse` in crates/proto-gazette/src/uuid.rs of estuary/flow.
const ACK_TXN = 0x2;
const FLAGS_MASK = 0x3ff;
const MESSAGE_UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-([0-9a-f]{4})-[0-9a-f]{12}$/i;

export const hasAckTxnFlag = (uuid: string): boolean => {
    const match = MESSAGE_UUID.exec(uuid);

    // Show, rather than hide, a document whose UUID we cannot interpret.
    if (match === null) {
        return false;
    }

    const flags = Number.parseInt(match[1], 16) & FLAGS_MASK;

    return (flags & ACK_TXN) !== 0;
};

// Whether to show `val`, which is a record of a journal unless it couldn't be parsed.
function isShownRecord(val: any): val is JournalRecord {
    return Boolean(val?._meta?.uuid) && !hasAckTxnFlag(val._meta.uuid);
}

async function* streamAsyncIterator<T>(stream: ReadableStream<T>) {
    // Get a lock on the stream
    const reader = stream.getReader();

    try {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        while (true) {
            // Read from the stream
            const { done, value } = await reader.read();

            // Exit if we're done
            if (done) return;

            // Else yield the chunk
            yield value;
        }
    } finally {
        reader.releaseLock();
    }
}

async function readAllDocuments<T>(stream: ReadableStream<T>) {
    const accum: T[] = [];

    for await (const item of streamAsyncIterator(stream)) {
        accum.push(item);
    }

    return accum;
}

const NEWLINE = '\n'.charCodeAt(0);

interface WholeRecords {
    // Offset at which the first whole record begins, if there is one.
    start: number | undefined;
    // Offset at which the last whole record ends, or undefined if nothing was read.
    end: number | undefined;
    records: JournalRecord[];
}

// Parses the whole records of a journal read. A read that doesn't start at the
// beginning of a record starts with the end of one, which is skipped. The read
// before it must end at the returned `start` in order to hold that record.
const parseWholeRecords = (
    responses: ProtocolReadResponse[],
    startsWithRecord: boolean
): WholeRecords => {
    const decoder = new TextDecoder();
    let start: number | undefined;
    let end: number | undefined;
    let text = '';

    responses.forEach(({ content, offset }) => {
        if (!content) {
            return;
        }

        const contentStart = Number(offset ?? 0);
        const bytes = Uint8Array.from(atob(content), (char) =>
            char.charCodeAt(0)
        );
        const lastNewline = bytes.lastIndexOf(NEWLINE);

        if (lastNewline !== -1) {
            end = contentStart + lastNewline + 1;
        }

        let skip = 0;

        if (start === undefined) {
            skip = startsWithRecord ? 0 : bytes.indexOf(NEWLINE) + 1;

            if (!startsWithRecord && skip === 0) {
                return;
            }

            start = contentStart + skip;
        }

        text += decoder.decode(bytes.subarray(skip), { stream: true });
    });

    // What follows the last newline is empty, or is an incomplete record.
    const lines = text.split('\n').slice(0, -1);

    const records = lines
        .map((line) => {
            try {
                return JSON.parse(line);
            } catch {
                return null;
            }
        })
        .filter(isShownRecord);

    return { start: lines.length > 0 ? start : undefined, end, records };
};

export async function loadDocuments({
    journalName,
    client,
    documentCount,
    maxBytes,
    offsets,
}: LoadDocumentsProps): Promise<LoadDocumentsResponse> {
    if (!client || !journalName || journalName.length === 0) {
        console.warn('Cannot load documents without client and journal');
        return {
            documents: [],
            tooManyBytes: false,
        };
    }

    const clientResponse = await client.read({
        metadataOnly: true,
        journal: journalName,
    });

    if (clientResponse.err()) {
        const clientError = clientResponse.unwrap_err();

        if (!Boolean(clientError.body.message)) {
            logRocketEvent(CustomEvents.JOURNAL_DATA, {
                missingErrorStatus: 'clientError',
            });
        }

        throw new Error(clientError.body.message);
    }

    const metaInfo = clientResponse.unwrap();

    const generator = streamAsyncIterator<ProtocolReadResponse>(metaInfo);
    const metadataResponse = (await generator.next()).value;

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!metadataResponse?.writeHead) {
        throw new Error('Unable to load metadata');
    }

    // Log so we can keep track of statuses we should add custom messages for
    logRocketConsole(CustomEvents.JOURNAL_DATA_STATUS, {
        val: metadataResponse.status,
    });

    if (journalStatusIsError(metadataResponse?.status)) {
        if (!Boolean(metadataResponse.status)) {
            logRocketEvent(CustomEvents.JOURNAL_DATA, {
                missingErrorStatus: 'metadataResponse',
            });
        }
        throw new Error(metadataResponse.status);
    }

    // Now that we have passed the error we can start getting a response ready
    // TODO (typing) let docsMetaResponse: any; //ProtocolReadResponse
    const status: ProtocolStatus | undefined = metadataResponse?.status;
    let range: JournalByteRange = [-1, -1];
    let documents: JournalRecord[] = [];
    let attempt = 0;

    const head = parseInt(metadataResponse.writeHead, 10);
    const providedStart = offsets?.offset && offsets.offset > 0;

    const end =
        offsets?.endOffset && offsets.endOffset > 0 ? offsets.endOffset : head;
    let start = providedStart ? offsets.offset : end;

    // TODO (gross)
    // This is bad and I feel bad. The function uses references to vars up above.
    //   It was done so we could quickly add the ability to read based only on data size.
    // Future work is needed to full break this hook up into the stand alone pieces that are needed.
    //  More than likely we can have a hook for "readingByDoc" and one for "readingByByte" and have those
    //  share common functions
    const openRead = async (readStart: number, readEnd: number) =>
        (
            await client.read({
                journal: journalName,
                offset: `${readStart}`,
                endOffset: `${readEnd}`,
            })
        ).unwrap();

    const readResponses = async (readStart: number, readEnd: number) =>
        readAllDocuments(await openRead(readStart, readEnd));

    const getDocumentMinCount = async (minDocCount: number) => {
        while (
            documents.length < minDocCount &&
            start > 0 &&
            head - start <= maxBytes
        ) {
            attempt += 1;
            start = Math.max(0, start - INCREMENT * attempt);

            // TODO: Instead of inefficiently re-reading until we get the desired row count,
            // we should accumulate documents and shift `head` backwards using `ProtocolReadResponse.offset`
            const parsed = await readAllDocuments(
                parseJournalDocuments(await openRead(start, end))
            );

            range = [start, end];
            documents = parsed.filter(isShownRecord).slice(minDocCount * -1);
        }
    };

    // Older records may have expired. The metadata is of a read from offset zero,
    // which the broker moves forward to the oldest record that remains.
    const oldest = Math.min(Number(metadataResponse.offset ?? 0), end);

    // Reads the records before `end`. A window that begins part way through a record
    // starts at the next one, so that the next older window ends where this one
    // starts and holds the whole record. A window with nothing to show is widened.
    const readOlderRecords = async () => {
        for (
            let size = maxBytes;
            ;
            size = Math.min(size * 4, MAX_DOCUMENT_SIZE)
        ) {
            const windowStart = Math.max(oldest, end - size);
            const whole = parseWholeRecords(
                await readResponses(windowStart, end),
                windowStart === oldest
            );

            // An older window must reach the records that are already loaded. If
            // the read was cut short then load nothing, so that it's tried again.
            if (end !== head && whole.end !== end) {
                start = end;
                range = [end, end];
                return;
            }

            // A start of zero means that there's nothing older to read.
            start = windowStart === oldest ? 0 : (whole.start ?? windowStart);
            range = [start, whole.end ?? end];
            documents = whole.records;

            if (
                documents.length > 0 ||
                windowStart === oldest ||
                size >= MAX_DOCUMENT_SIZE
            ) {
                return;
            }

            logRocketConsole(CustomEvents.JOURNAL_DATA_MAX_BYTES_NOT_ENOUGH);
        }
    };

    if (documentCount) {
        await getDocumentMinCount(documentCount);
    } else if (!providedStart && oldest === end) {
        // Everything older has expired.
        range = [0, end];
    } else if (!providedStart) {
        await readOlderRecords();
    } else if (start !== end) {
        // The start is the end of a prior read, so a record begins there. If the
        // start and end are the same then nothing newer has been written. The next
        // read starts after the last whole record, in case this one was cut short.
        const whole = parseWholeRecords(await readResponses(start, end), true);

        documents = whole.records;
        range = [start, whole.end ?? start];
    }

    return {
        documents,
        meta: {
            // We passed the entire meta back but replaced with the simpler
            //  ranges. Might need to add this back later for smarter parsing.
            // metadataResponse,
            // docsMetaResponse,
            range,
            status,
        },
        tooManyBytes: head - start >= maxBytes,
    };
}
