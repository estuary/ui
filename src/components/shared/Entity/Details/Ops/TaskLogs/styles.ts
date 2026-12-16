import { Popover, styled } from '@mui/material';

// The console and its portaled menus share a dark surface in both app themes.
const consoleStyles = `
    --base: #0c141f;
    --bar: #111c2a;
    --edge: #263445;
    --fg: #e2e9f2;
    --soft: #afbed0;
    --dim: #94a7bf;
    --focus: #b4c9ff;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    color-scheme: dark;
    color: var(--fg);
    font-size: 13px;
    line-height: 1.45;
    letter-spacing: normal;
    font-variant-numeric: tabular-nums;

    .ERROR { color: #ff796e; }
    .WARN { color: #f5b05d; }
    .INFO { color: #8aaaff; }
    .DEBUG { color: #83c2c7; }
    .TRACE { color: #a7aabe; }

    button, input {
        font: inherit;
        letter-spacing: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        margin: 0;
        min-width: 0;
    }
    button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        padding: 0 11px;
        height: 34px;
        border-radius: 6px;
        white-space: nowrap;
        font-weight: 500;
        color: var(--soft);
        cursor: pointer;
    }
    button:disabled { cursor: default; opacity: .55; }
    button:enabled:hover { background: #1a293b; }
    :focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
    svg { width: 16px; height: 16px; flex: none; }
    [role="alert"] { color: #ffac96; }

    @media (pointer: coarse) {
        button { min-height: 44px; }
    }
`;

export const LogMenu = styled(Popover)`
    .MuiPopover-paper {
        ${consoleStyles}
        width: 188px;
        background: #152131;
        padding: 6px;
        border: 1px solid #324258;
        border-radius: 10px;
        box-shadow:
            0 10px 28px #02060e80,
            0 2px 6px #02060e40;
        &:has(.range) {
            width: 306px;
        }
    }
    .MuiPopover-paper button {
        display: flex;
        width: 100%;
        justify-content: flex-start;
        gap: 10px;
        color: #cad6e6;
        font-weight: 400;
    }
    .MuiPopover-paper button[aria-pressed='true'] {
        color: #f2f6fc;
    }
    .MuiPopover-paper button:enabled:is(:hover, :focus-visible) {
        background: #22334a;
        color: white;
    }
    .MuiPopover-paper .levels button {
        display: grid;
        grid-template-columns: 7px 1fr 16px;
        justify-items: start;
    }
    .levels span {
        grid-column: 2;
    }
    .levels svg {
        grid-column: 3;
    }
    button:not(.back) svg:last-child {
        margin-left: auto;
        color: var(--focus);
    }
    hr {
        border: 0;
        border-top: 1px solid #2b3a4d;
        margin: 4px 7px;
    }
    .dot {
        width: 6px;
        height: 6px;
        background: currentColor;
        border-radius: 50%;
    }
    .range {
        padding: 3px 8px 8px;
        display: grid;
        gap: 12px;
        grid-template-columns: minmax(0, 1fr);
    }
    .range .back {
        padding: 0;
        gap: 6px;
        color: var(--fg);
    }
    .range label {
        display: grid;
        gap: 5px;
        color: var(--soft);
        font-size: 12px;
    }
    .range input {
        color: var(--fg);
        padding: 7px 9px;
        background: var(--base);
        border: 1px solid #34465d;
        border-radius: 6px;
        width: 100%;
        font-size: 13px;
    }
    .range small {
        font-size: 12px;
        color: var(--soft);
    }
    .range small[role='alert'] {
        color: #ffac96;
    }
    .MuiPopover-paper .range button[type='submit'],
    .MuiPopover-paper .range button[type='submit']:enabled:hover {
        justify-content: center;
        background: #b9cdff;
        color: #11213c;
        font-weight: 600;
    }
    .range button[type='submit']:focus-visible {
        outline-color: var(--base);
    }
`;

export const LogViewer = styled('div')`
    ${consoleStyles}
    container-type: inline-size;
    flex: 1;
    min-height: 0;
    width: 100%;
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--edge);
    border-radius: 11px;
    background: var(--base);
    display: flex;
    flex-direction: column;

    .toolbar {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        line-height: 17px;
        padding: 9px 10px;
        border-bottom: 1px solid var(--edge);
        background: var(--bar);
        white-space: nowrap;
    }
    .finder {
        display: flex;
        position: relative;
        align-items: center;
        color: var(--dim);
        flex: 1;
        min-width: 0;
        height: 34px;
        gap: 9px;
        padding: 0 5px 0 8px;
        border-radius: 6px;
        order: -2;
    }
    .finder:focus-within {
        background: var(--base);
        box-shadow: 0 0 0 1px #516889;
    }
    .finder label {
        container-type: inline-size;
        display: grid;
        grid-template-columns: 16px minmax(0, 1fr);
        flex: 1;
        min-width: 0;
        height: 100%;
        align-items: center;
        gap: 9px;
        cursor: text;
    }
    .finder input,
    .search-hint {
        grid-area: 1 / 2;
    }
    .finder input {
        width: 100%;
        height: 1lh;
        color: var(--fg);
        outline: none;
    }
    .finder input::placeholder {
        color: var(--dim);
        opacity: 1;
    }
    .search-hint {
        display: none;
        align-items: center;
        gap: 4px;
        pointer-events: none;
    }
    @media not (pointer: coarse) {
        @container (min-width: 14em) {
            .finder input:not(:focus)::placeholder {
                color: transparent;
            }
            .finder input:placeholder-shown:not(:focus) + .search-hint {
                display: flex;
            }
        }
    }
    .finder kbd {
        display: grid;
        place-items: center;
        width: 18px;
        height: 18px;
        border: 1px solid #4a5b71;
        border-radius: 4px;
        font: inherit;
        font-size: 12px;
        line-height: 1;
    }
    .finder button {
        width: 26px;
        height: 26px;
        padding: 0;
        color: var(--focus);
    }
    .finder [role='alert'] {
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        padding: 6px 12px;
        border: 1px solid var(--edge);
        border-radius: 6px;
        background: var(--bar);
        z-index: 1;
    }

    .read-progress {
        display: flex;
        gap: 0 1ch;
        min-width: 12ch;
        justify-content: end;
        text-align: right;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        color: var(--soft);
    }
    .read-progress time::before {
        content: 'back to ';
    }
    .finder [role='progressbar'] {
        color: var(--focus);
    }
    @media (prefers-reduced-motion: reduce) {
        .finder [role='progressbar'],
        .finder circle {
            animation: none;
        }
    }

    .toolbar .down {
        width: 13px;
        color: var(--dim);
    }
    .refresh {
        padding: 0 7px;
    }
    .refresh svg {
        width: 15px;
    }
    .separator {
        width: 1px;
        height: 18px;
        background: #2d3b4e;
        margin: 0 5px;
    }
    .toolbar button[aria-expanded='true'],
    .toolbar .active {
        background: #22334a;
        color: #e0ebff;
    }
    .follow {
        color: #c9d9ff;
    }
    .follow.live {
        color: #70e0bc;
        background: #12322f;
    }
    .newer {
        order: -1;
        padding: 0 9px;
        background: #223750;
        color: #ccddff;
        font-size: 12px;
        height: 28px;
    }
    .limit {
        text-align: center;
        font-size: 12px;
        color: var(--dim);
        padding: 6px;
    }
    .notice {
        padding: 8px 18px;
        color: #f5c084;
        border-bottom: 1px solid var(--edge);
    }
    .notice button,
    .older,
    .empty button {
        color: var(--focus);
    }
    .older {
        /* Keep paging beside the toolbar in the tab order, ahead of the row actions. */
        order: 1;
        flex-shrink: 0;
        border-top: 1px solid var(--edge);
        border-radius: 0;
        height: 38px;
    }
    .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 50px 0;
        color: var(--soft);
        gap: 8px;
    }

    .readout {
        position: relative;
        flex: 1;
        min-height: 0;
        overscroll-behavior: contain;
        padding: 14px 0;
        overflow: auto;
        overflow-anchor: none;
        scrollbar-width: thin;
        scrollbar-color: #344358 transparent;
    }
    summary {
        cursor: pointer;
        user-select: text;
        -webkit-user-select: text;
    }
    ::selection {
        background: #415477;
        color: white;
    }
    mark {
        background: #5c4927;
        color: #ffdc8d;
        border-radius: 2px;
    }
    .line {
        display: grid;
        grid-template-columns: 9ch 6.5ch minmax(0, 1fr);
        column-gap: 14px;
        align-items: start;
        padding: 0 16px 0 18px;
        list-style: none;
        color: #dae3ef;
        font: 400 12.5px/25px var(--mono);
        font-variant-ligatures: none;
    }
    [data-dates='true'] .line {
        grid-template-columns: 16.7ch 6.5ch minmax(0, 1fr);
    }
    .line::-webkit-details-marker {
        display: none;
    }
    .line:hover {
        background: #142131;
    }
    .readout > details[open] {
        background: #121f2f;
        box-shadow: inset 2px 0 #92b5f5;
    }
    details[open] > .line {
        background: #1b2c4088;
    }
    .line button {
        display: block;
        text-align: left;
        padding: 0;
        width: fit-content;
        height: auto;
        min-height: 0;
        font-weight: inherit;
        border-radius: 0;
    }
    .line .time {
        color: #a1b2c7;
    }
    .line .level {
        font-size: 0.94em;
        font-weight: 600;
        letter-spacing: 0.025em;
    }
    .line button:enabled:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
        background: none;
    }
    .message {
        overflow: hidden;
        white-space: pre;
        text-overflow: ellipsis;
    }
    .message:has(mark),
    dd,
    pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        tab-size: 2;
    }
    .extra {
        color: #9eafc5;
    }
    .record {
        padding: 10px 18px 13px;
        font: 12px/1.55 var(--mono);
    }
    .record dl {
        display: grid;
        grid-template-columns: min(120px, 29%) minmax(0, 1fr);
        gap: 6px 10px;
        margin: 0 0 8px;
    }
    dt {
        color: var(--dim);
    }
    dd,
    pre {
        overflow: auto;
        max-height: 38lh;
        margin: 0;
    }
    pre {
        font: inherit;
        background: var(--base);
        padding: 10px;
        margin-top: 6px;
    }
    .record button,
    .record summary {
        color: var(--focus);
    }
    .record button {
        height: auto;
    }

    @media (pointer: coarse) {
        .finder {
            height: 44px;
        }
        .finder button {
            width: 44px;
        }
    }
    @container (max-width: 920px) {
        .toolbar > button {
            padding: 0 7px;
        }
        .read-progress {
            flex-direction: column;
            font-size: 11px;
            line-height: 14px;
        }
        .read-progress time::before {
            content: none;
        }
    }
    @container (max-width: 610px) {
        .toolbar {
            flex-wrap: wrap;
            gap: 5px;
            justify-content: space-between;
        }
        .finder {
            background: var(--base);
        }
        .toolbar::before {
            content: '';
            order: -1;
            width: 100%;
            height: 0;
        }
        .newer {
            order: -2;
        }
        .separator {
            display: none;
        }
    }
    @container (max-width: 520px) {
        .toolbar {
            gap: 3px;
            padding: 7px;
        }
        .toolbar > button {
            gap: 4px;
            padding: 0 5px;
        }
        .toolbar .down {
            display: none;
        }
        .line,
        [data-dates='true'] .line {
            grid-template-columns: max-content 1fr;
            padding: 4px 11px;
            font-size: 12px;
            line-height: 20px;
        }
        .message {
            grid-column: 1 / -1;
        }
        .record {
            padding: 9px 11px;
        }
    }
    @container (max-width: 360px) {
        .toolbar > button:not([aria-label]) svg {
            display: none;
        }
    }
`;
