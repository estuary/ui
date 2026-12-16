import type { ReactNode } from 'react';
import type { TaskLogLevel } from 'src/api/taskLogs/types';
import type { Filters } from 'src/components/shared/Entity/Details/Ops/TaskLogs/filters';

import { useEffect, useRef, useState } from 'react';

import { CircularProgress } from '@mui/material';

import {
    Check,
    Clock,
    Filter,
    NavArrowDown,
    NavArrowLeft,
    NavArrowRight,
    Search,
    Xmark,
} from 'iconoir-react';
import { DateTime } from 'luxon';
import prettyBytes from 'pretty-bytes';

import {
    levels,
    rangeFromInputs,
} from 'src/components/shared/Entity/Details/Ops/TaskLogs/filters';
import { LogMenu } from 'src/components/shared/Entity/Details/Ops/TaskLogs/styles';

interface ControlProps {
    filter: Filters;
    apply: (filter: Filters) => void;
}

export function LogSearch({
    filter,
    apply,
    bytesRead,
    reached,
}: ControlProps & { bytesRead?: number; reached?: string }) {
    const input = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState<string | null>(null);
    const text = draft ?? filter.text ?? '';
    const changed = text !== (filter.text ?? '');
    const tooLong = new TextEncoder().encode(text).length > 256;
    const progress = bytesRead
        ? prettyBytes(bytesRead, { binary: true }) + ' read'
        : 'Reading…';
    const reachedTime =
        reached &&
        DateTime.fromISO(reached, { zone: 'utc', locale: 'en-GB' }).toFormat(
            'dd LLL HH:mm:ss'
        );

    useEffect(() => {
        function focusSearch(event: KeyboardEvent) {
            if (
                event.key !== '/' ||
                event.defaultPrevented ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.isComposing ||
                !(event.target instanceof HTMLElement) ||
                event.target.closest(
                    'input, textarea, select, [contenteditable], [role="dialog"], [role="textbox"]'
                )
            ) {
                return;
            }
            event.preventDefault();
            input.current?.focus();
        }
        document.addEventListener('keydown', focusSearch);
        return () => document.removeEventListener('keydown', focusSearch);
    }, []);

    function submit(value: string) {
        setDraft(null);
        apply({ ...filter, text: value || undefined });
    }

    return (
        <form
            role="search"
            aria-label="Search task logs"
            data-private
            className="finder ph-no-capture ph-mask"
            autoComplete="off"
            onSubmit={(event) => {
                event.preventDefault();
                if (!tooLong) {
                    submit(text);
                }
            }}
        >
            <label>
                {bytesRead === undefined ? (
                    <Search aria-hidden="true" />
                ) : (
                    <CircularProgress
                        size={16}
                        color="inherit"
                        aria-label="Reading task logs"
                        aria-valuetext={
                            reachedTime
                                ? `${progress}, back to ${reachedTime} UTC`
                                : progress
                        }
                    />
                )}
                <input
                    ref={input}
                    type="text"
                    role="searchbox"
                    placeholder="Search logs"
                    aria-label="Search messages and fields"
                    aria-keyshortcuts="/"
                    aria-invalid={tooLong}
                    enterKeyHint="search"
                    spellCheck={false}
                    autoCapitalize="off"
                    autoCorrect="off"
                    data-private
                    className="ph-no-capture ph-mask"
                    value={text}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === 'Escape' &&
                            !event.nativeEvent.isComposing
                        ) {
                            event.preventDefault();
                            setDraft(null);
                            event.currentTarget.blur();
                        }
                    }}
                />
                <span className="search-hint" aria-hidden="true">
                    Type <kbd>/</kbd> to search logs
                </span>
            </label>
            {bytesRead !== undefined ? (
                <span className="read-progress">
                    <span title="Log data read for this page, including cached data">
                        {progress}
                    </span>
                    {reachedTime ? (
                        <time
                            dateTime={reached}
                            title="Searched back to this time (UTC)"
                        >
                            {reachedTime}
                        </time>
                    ) : null}
                </span>
            ) : null}
            {tooLong ? (
                <span role="alert">Use at most 256 UTF-8 bytes.</span>
            ) : null}
            {changed ? (
                <button
                    type="submit"
                    aria-label="Search"
                    title="Search (Enter)"
                    disabled={tooLong}
                >
                    <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M14 3v6H2m4-4L2 9l4 4" />
                    </svg>
                </button>
            ) : text ? (
                <button
                    type="button"
                    aria-label="Clear search"
                    title="Clear search"
                    onClick={() => {
                        submit('');
                        input.current?.focus();
                    }}
                >
                    <Xmark aria-hidden="true" />
                </button>
            ) : null}
        </form>
    );
}

function Picker({
    name,
    label,
    active,
    iconOnly,
    onOpen,
    children,
    hint,
}: {
    name: string;
    hint?: string;
    label: ReactNode;
    active: boolean;
    iconOnly?: boolean;
    onOpen?: () => void;
    children: (close: () => void) => ReactNode;
}) {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const close = () => setAnchor(null);
    return (
        <>
            <button
                type="button"
                className={active ? 'active' : undefined}
                aria-label={iconOnly ? name : undefined}
                aria-haspopup="dialog"
                aria-expanded={!!anchor}
                title={hint ?? name}
                onClick={(event) => {
                    onOpen?.();
                    setAnchor(event.currentTarget);
                }}
            >
                {label}
                {iconOnly ? null : (
                    <NavArrowDown className="down" aria-hidden="true" />
                )}
            </button>
            <LogMenu
                open={!!anchor}
                anchorEl={anchor}
                onClose={close}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: -6, horizontal: 'right' }}
                slotProps={{ paper: { 'role': 'dialog', 'aria-label': name } }}
                onKeyDown={(event) => {
                    if (
                        (event.key !== 'ArrowUp' &&
                            event.key !== 'ArrowDown') ||
                        event.target instanceof HTMLInputElement
                    ) {
                        return;
                    }
                    event.preventDefault();
                    const choices = Array.from(
                        event.currentTarget.querySelectorAll<HTMLButtonElement>(
                            'button:enabled'
                        )
                    );
                    const current = choices.indexOf(
                        document.activeElement as HTMLButtonElement
                    );
                    const next =
                        event.key === 'ArrowUp'
                            ? current <= 0
                                ? choices.length - 1
                                : current - 1
                            : (current + 1) % choices.length;
                    choices[next]?.focus();
                }}
            >
                {children(close)}
            </LogMenu>
        </>
    );
}

function levelName(level: TaskLogLevel) {
    return level[0] + level.slice(1).toLowerCase();
}

export function LevelPicker({ filter, apply }: ControlProps) {
    const selected = filter.levels;
    const all = selected.length === 0;
    const compact = selected.length > 2;
    const label = all ? 'All levels' : selected.map(levelName).join(' + ');

    function toggle(level: TaskLogLevel) {
        const next = selected.includes(level)
            ? selected.filter((item) => item !== level)
            : levels.filter(
                  (item) => item === level || selected.includes(item)
              );
        apply({ ...filter, levels: next.length === levels.length ? [] : next });
    }

    return (
        <Picker
            name="Filter by level"
            label={compact ? <Filter aria-hidden="true" /> : label}
            iconOnly={compact}
            hint={compact ? 'Filter by level (' + label + ')' : undefined}
            active={!all}
        >
            {() => (
                <div className="levels">
                    <button
                        type="button"
                        aria-pressed={all}
                        onClick={() => !all && apply({ ...filter, levels: [] })}
                    >
                        <span>All levels</span>
                        {all ? <Check aria-hidden="true" /> : null}
                    </button>
                    <hr />
                    {levels.map((level) => (
                        <button
                            type="button"
                            key={level}
                            aria-pressed={selected.includes(level)}
                            onClick={() => toggle(level)}
                        >
                            <i className={'dot ' + level} aria-hidden="true" />
                            <span>{levelName(level)}</span>
                            {selected.includes(level) ? (
                                <Check aria-hidden="true" />
                            ) : null}
                        </button>
                    ))}
                </div>
            )}
        </Picker>
    );
}

const periods = [
    { name: 'Latest', label: 'Latest', minutes: 0 },
    { name: 'Last 15 minutes', label: '15 min', minutes: 15 },
    { name: 'Last hour', label: '1 hour', minutes: 60 },
    { name: 'Last 24 hours', label: '24 hours', minutes: 1440 },
];

function inputTime(value?: string) {
    return value
        ? DateTime.fromISO(value, { zone: 'utc' }).toFormat(
              "yyyy-MM-dd'T'HH:mm:ss.SSS"
          )
        : '';
}

type Range = Pick<Filters, 'since' | 'until'>;

type Editor = 'Custom range' | 'Around a time' | null;

function TimeOptions({
    filter,
    minutes,
    choose,
    mode,
    setMode,
}: {
    mode: Editor;
    setMode: (mode: Editor) => void;
    filter: Filters;
    minutes: number | null;
    choose: (range: Range) => void;
}) {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const back = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (mode) back.current?.focus({ preventScroll: true });
    }, [mode]);
    const point = mode === 'Around a time';
    const bounds = rangeFromInputs(from, to, point);
    if (!mode) {
        return (
            <>
                {periods.map((period) => (
                    <button
                        key={period.name}
                        type="button"
                        aria-pressed={
                            period.minutes ? undefined : minutes === 0
                        }
                        onClick={() => {
                            const now = DateTime.utc();
                            choose(
                                period.minutes
                                    ? {
                                          since: now
                                              .minus({
                                                  minutes: period.minutes,
                                              })
                                              .toISO(),
                                          until: now.toISO(),
                                      }
                                    : {}
                            );
                        }}
                    >
                        {period.name}
                        {!period.minutes && minutes === 0 ? (
                            <Check aria-hidden="true" />
                        ) : null}
                    </button>
                ))}
                <hr />
                {(['Custom range', 'Around a time'] as const).map((name) => (
                    <button
                        type="button"
                        key={name}
                        onClick={() => {
                            const center =
                                filter.since && minutes === 10
                                    ? DateTime.fromISO(filter.since)
                                          .plus({ minutes: 5 })
                                          .toISO()
                                    : null;
                            setFrom(
                                inputTime(
                                    name === 'Around a time'
                                        ? (center ??
                                              DateTime.utc()
                                                  .startOf('second')
                                                  .toISO())
                                        : filter.since
                                )
                            );
                            setTo(inputTime(filter.until));
                            setMode(name);
                        }}
                    >
                        {name} <NavArrowRight aria-hidden="true" />
                    </button>
                ))}
            </>
        );
    }

    return (
        <form
            className="range"
            onSubmit={(event) => {
                event.preventDefault();
                if (bounds) choose(bounds);
            }}
        >
            <button
                type="button"
                className="back"
                ref={back}
                aria-label="Back to time ranges"
                onClick={() => setMode(null)}
            >
                <NavArrowLeft aria-hidden="true" /> {mode}
            </button>
            <label>
                {point ? 'Time · UTC (± 5 minutes)' : 'From · UTC'}
                <input
                    type="datetime-local"
                    step="0.001"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                />
            </label>
            {point ? null : (
                <label>
                    Before · UTC
                    <input
                        type="datetime-local"
                        step="0.001"
                        value={to}
                        onChange={(event) => setTo(event.target.value)}
                    />
                </label>
            )}
            {!point && !bounds ? (
                from && to ? (
                    <small role="alert">
                        The end must be later than the start.
                    </small>
                ) : (
                    <small>Either end can be left open.</small>
                )
            ) : null}
            <button type="submit" disabled={!bounds}>
                Apply time
            </button>
        </form>
    );
}

export function RangePicker({ filter, apply }: ControlProps) {
    // Popover remeasures its anchor when the editor changes the menu width.
    const [mode, setMode] = useState<Editor>(null);
    const { since, until } = filter;
    const start = since ? DateTime.fromISO(since, { zone: 'utc' }) : null;
    const end = until ? DateTime.fromISO(until, { zone: 'utc' }) : null;
    const minutes =
        start && end
            ? end.diff(start, 'minutes').minutes
            : start || end
              ? null
              : 0;
    const label =
        periods.find((p) => p.minutes === minutes)?.label ??
        (minutes === 10 ? '± 5 min' : 'Custom');
    const first = start?.toFormat('dd LLL HH:mm:ss');
    const last = end?.toFormat(
        start && start.hasSame(end, 'day') ? 'HH:mm:ss' : 'dd LLL HH:mm:ss'
    );
    const interval =
        first && last
            ? first + ' – ' + last
            : first
              ? 'From ' + first
              : last
                ? 'Before ' + last
                : '';

    return (
        <Picker
            name="Time range in UTC"
            hint={interval ? interval + ' UTC' : undefined}
            onOpen={() => setMode(null)}
            label={
                <>
                    <Clock aria-hidden="true" /> {label}
                </>
            }
            active={!!(since || until)}
        >
            {(close) => (
                <TimeOptions
                    mode={mode}
                    setMode={setMode}
                    filter={filter}
                    minutes={minutes}
                    choose={(range) => {
                        close();
                        apply({
                            levels: filter.levels,
                            text: filter.text,
                            ...range,
                        });
                    }}
                />
            )}
        </Picker>
    );
}
