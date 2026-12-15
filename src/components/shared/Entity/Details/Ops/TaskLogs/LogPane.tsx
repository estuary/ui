import type { ReactNode, RefObject } from 'react';
import type { LogRecord } from 'src/api/taskLogs';
import type { TaskLogLevel } from 'src/gql-types/graphql';

import { memo, useState } from 'react';

const clock = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
});

const day = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
});

function short(value: string, max = 180) {
    const first = value.split('\n', 1)[0];
    return first.length > max || first.length < value.length
        ? first.slice(0, max) + '…'
        : first;
}

// Lowercasing may expand a character. Translate the bounds back to the
// original string before slicing, so the displayed characters stay intact.
function highlight(value: string, term: string, preview = false) {
    if (!term) {
        return value;
    }
    const needle = term.toLowerCase();
    const at = value.toLowerCase().indexOf(needle);
    if (at === -1) {
        return value;
    }
    let start = 0;
    let end = 0;
    let folded = 0;
    for (const ch of value) {
        if (folded <= at) {
            start = end;
        }
        end += ch.length;
        folded += ch.toLowerCase().length;
        if (folded >= at + needle.length) {
            break;
        }
    }
    let before = value.slice(0, start);
    let after = value.slice(end);
    if (preview) {
        // Diagnostics often contain a pretty-printed document. Show just the
        // matching line, with the original whitespace inside the hit.
        before = before.slice(before.lastIndexOf('\n') + 1).trimStart();
        after = after.split('\n', 1)[0].trimEnd();
        if (before.length > 48) {
            before = '…' + before.slice(-48);
        }
        after = short(after, 60);
    }
    return (
        <>
            {before}
            <mark>{value.slice(start, end)}</mark>
            {after}
        </>
    );
}

function diagnostic(row: LogRecord) {
    const error = row.fields?.error;
    return typeof error === 'string'
        ? error
        : error == null
          ? ''
          : JSON.stringify(error);
}

function Summary({ row, term }: { row: LogRecord; term: string }) {
    const msg = row.message.trim() ? row.message : '';
    if (row.matchExcerpt != null) {
        if (row.matchPath === '/message') {
            return highlight(
                row.truncated ? row.matchExcerpt : msg,
                term,
                true
            );
        }
        return (
            <>
                {msg ? short(msg, 70) : ''}
                <span className="extra">
                    {msg ? ' · ' : ''}
                    {row.matchPath ? (
                        <>{highlight(row.matchPath, term)} </>
                    ) : null}
                    {highlight(row.matchExcerpt, term, true)}
                </span>
            </>
        );
    }

    const error = diagnostic(row);
    if (!msg) {
        return error ? short(error) : short(JSON.stringify(row.fields ?? {}));
    }
    return (
        <>
            {short(msg, 360)}
            {error && msg !== error ? (
                <span className="extra"> · {short(error)}</span>
            ) : null}
        </>
    );
}

function RecordDetails({ row, term }: { row: LogRecord; term: string }) {
    const { ts, message, fields, shard, position, uuid, truncated } = row;
    const error = diagnostic(row);
    const [copyLabel, setCopyLabel] = useState('Copy timestamp');
    const details =
        fields && typeof fields === 'object' && !Array.isArray(fields) && error
            ? Object.fromEntries(
                  Object.entries(fields).filter(([key]) => key !== 'error')
              )
            : fields;
    const shardName =
        typeof shard?.name === 'string'
            ? [
                  shard.kind,
                  shard.name,
                  [shard.keyBegin, shard.rClockBegin]
                      .filter((s) => typeof s === 'string')
                      .join(' / '),
              ]
                  .filter((s) => typeof s === 'string' && s)
                  .join(' · ')
            : JSON.stringify(shard);
    return (
        <div className="record">
            <dl>
                {error ? (
                    <>
                        <dt>Error</dt>
                        <dd>{highlight(error, term)}</dd>
                    </>
                ) : null}
                {message ? (
                    <>
                        <dt>Message</dt>
                        <dd>{highlight(message, term)}</dd>
                    </>
                ) : null}
                <dt>Timestamp</dt>
                <dd>
                    {ts}{' '}
                    {navigator.clipboard ? (
                        <button
                            type="button"
                            onClick={() => {
                                void navigator.clipboard.writeText(ts).then(
                                    () => setCopyLabel('Copied'),
                                    () =>
                                        setCopyLabel(
                                            'Copy failed. Select timestamp to copy.'
                                        )
                                );
                            }}
                        >
                            {copyLabel}
                        </button>
                    ) : null}
                </dd>
                {shard ? (
                    <>
                        <dt>Shard</dt>
                        <dd>{shardName}</dd>
                    </>
                ) : null}
                {typeof shard?.build === 'string' ? (
                    <>
                        <dt>Build</dt>
                        <dd>{shard.build}</dd>
                    </>
                ) : null}
                {details && Object.keys(details).length ? (
                    <>
                        <dt>Fields</dt>
                        <dd>
                            {highlight(JSON.stringify(details, null, 2), term)}
                        </dd>
                    </>
                ) : null}
                <dt>Position</dt>
                <dd>{position}</dd>
                {uuid ? (
                    <>
                        <dt>UUID</dt>
                        <dd>{uuid}</dd>
                    </>
                ) : null}
            </dl>
            {truncated ? (
                <div>Record shortened. Some fields may be missing.</div>
            ) : null}
            <details>
                <summary>Record JSON</summary>
                <pre>
                    {JSON.stringify(
                        {
                            ts,
                            level: row.level,
                            message,
                            fields,
                            shard,
                            uuid,
                            position,
                        },
                        null,
                        2
                    )}
                </pre>
            </details>
        </div>
    );
}

interface RowActions {
    onLevel: (level: TaskLogLevel) => void;
    onTime: (ts: string) => void;
    showDate: boolean;
    term: string;
}

const Line = memo(function Line({
    row,
    term,
    showDate,
    onLevel,
    onTime,
}: RowActions & { row: LogRecord }) {
    const [open, setOpen] = useState(false);
    const date = new Date(row.ts);
    const time = clock.format(date);
    return (
        <details onToggle={(event) => setOpen(event.currentTarget.open)}>
            <summary
                className="line"
                onClick={(event) => {
                    if (window.getSelection()?.isCollapsed === false) {
                        event.preventDefault();
                    }
                }}
            >
                <button
                    type="button"
                    className="time"
                    title={row.ts + ' · Show ± 5 minutes'}
                    aria-label={
                        'Show five minutes around ' +
                        day.format(date) +
                        ' ' +
                        time +
                        ' UTC'
                    }
                    onClick={(event) => {
                        event.preventDefault();
                        onTime(row.ts);
                    }}
                >
                    <time dateTime={row.ts}>
                        {showDate ? day.format(date) + ' ' : ''}
                        {time}
                    </time>
                </button>
                <button
                    type="button"
                    className={'level ' + row.level}
                    aria-label={'Filter by ' + row.level}
                    title={'Filter by ' + row.level}
                    onClick={(event) => {
                        event.preventDefault();
                        onLevel(row.level);
                    }}
                >
                    {row.level}
                </button>
                <span className="message">
                    <Summary row={row} term={term} />
                    {row.truncated ? (
                        <span className="extra"> · shortened</span>
                    ) : null}
                </span>
            </summary>
            {open ? <RecordDetails row={row} term={term} /> : null}
        </details>
    );
});

interface PaneProps extends RowActions {
    pane: RefObject<HTMLDivElement>;
    rows: LogRecord[];
    empty: ReactNode;
    limited: boolean;
}

export function LogPane({ pane, rows, empty, limited, ...actions }: PaneProps) {
    return (
        <section
            ref={pane}
            data-private
            className="readout ph-no-capture ph-mask"
            data-dates={actions.showDate}
            aria-label="Task logs, newest first, UTC"
            tabIndex={0}
        >
            {rows.length ? (
                rows.map((row) => (
                    <Line key={row.position} row={row} {...actions} />
                ))
            ) : (
                <div className="empty">{empty}</div>
            )}
            {limited ? (
                <div className="limit">
                    Choose a time range to see older logs.
                </div>
            ) : null}
        </section>
    );
}
