import type * as broker from 'src/services/gazette/gen/broker';
import type { JsonObject } from 'src/services/gazette/util';

import { Result } from 'src/services/gazette/result';
import { JournalSelector } from 'src/services/gazette/selector';
import {
    decodeContent,
    parseJSONStream,
    readStreamToEnd,
    splitStream,
    unwrapResult,
} from 'src/services/gazette/streams';
import { doFetch, ResponseError } from 'src/services/gazette/util';

export class JournalClient {
    private authToken: string;
    private baseUrl: URL;

    constructor(baseUrl: URL, authToken: string) {
        this.authToken = authToken;
        this.baseUrl = baseUrl;
    }

    async list(
        include: JournalSelector = new JournalSelector(),
        exclude: JournalSelector = new JournalSelector()
    ): Promise<Result<broker.ProtocolListResponse, ResponseError>> {
        const url = `${this.baseUrl.toString()}v1/journals/list`;
        const body = {
            selector: {
                include: include.toLabelSet(),
                exclude: exclude.toLabelSet(),
            },
        };

        const result = await doFetch(url, this.authToken, body);

        if (result.ok()) {
            // The List RPC is server-streaming: a large listing arrives as multiple
            // newline-delimited `{ result: ListResponse }` frames, because the broker
            // caps the number of journals per frame. Drain the stream and merge every
            // frame's journals into one response. Once the first frame is sent, the
            // HTTP status is already 200, so a later failure arrives as an
            // `{ error: ... }` frame and must fail the whole listing.
            const response = result.unwrap();
            const stream = response
                .body!.pipeThrough(new TextDecoderStream())
                .pipeThrough(splitStream('\n'))
                .pipeThrough(parseJSONStream());

            const frames: Array<{
                result?: broker.ProtocolListResponse;
                error?: broker.RuntimeStreamError;
            }> = await readStreamToEnd(stream);

            const failed = frames.find((frame) => frame.error);
            if (failed) {
                return Result.Err(
                    ResponseError.fromStreamError(failed.error!, response)
                );
            }

            const merged: broker.ProtocolListResponse = {
                status: frames[0]?.result?.status,
                header: frames[0]?.result?.header,
                journals: frames.flatMap(
                    (frame) => frame.result?.journals ?? []
                ),
            };

            return Result.Ok(merged);
        } else {
            return Result.Err(
                await ResponseError.fromStreamResponse(result.unwrap_err())
            );
        }
    }

    async read(
        req: broker.ProtocolReadRequest
    ): Promise<
        Result<ReadableStream<broker.ProtocolReadResponse>, ResponseError>
    > {
        const url = `${this.baseUrl.toString()}v1/journals/read`;

        const result = await doFetch(url, this.authToken, req);

        if (result.ok()) {
            const reader = result
                .unwrap()
                .body!.pipeThrough(new TextDecoderStream())
                .pipeThrough(splitStream('\n'))
                .pipeThrough(parseJSONStream())
                .pipeThrough(unwrapResult());

            return Result.Ok(reader);
        } else {
            return Result.Err(
                await ResponseError.fromStreamResponse(result.unwrap_err())
            );
        }
    }
}

export function parseJournalDocuments(
    stream: ReadableStream<broker.ProtocolReadResponse>
): ReadableStream<JsonObject> {
    return stream!
        .pipeThrough(decodeContent())
        .pipeThrough(splitStream('\n'))
        .pipeThrough(parseJSONStream());
}
