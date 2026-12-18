import type { User } from '@supabase/supabase-js';
import type { LogBatch } from 'src/api/taskLogs';

import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';

import {
    cursor,
    line,
    open,
    progress,
    stop,
} from 'src/api/__tests__/taskLogFixtures';
import { LogReadError, TaskLogReader } from 'src/api/taskLogs';
import Ops from 'src/components/shared/Entity/Details/Ops';
import { useUserStore } from 'src/context/User/useUserContextStore';

import '@testing-library/jest-dom/vitest';

vi.mock(import('src/hooks/details/useEntityShouldShowLogs'), () => ({
    default: () => true,
}));
const read = vi.fn<TaskLogReader['read']>();
function show(params = '') {
    const router = createMemoryRouter([{ path: '*', element: <Ops /> }], {
        initialEntries: [
            '/captures/details/ops?catalogName=acmeCo%2Fdemo' + params,
        ],
    });
    render(
        <IntlProvider locale="en">
            <RouterProvider router={router} />
        </IntlProvider>
    );
    return router;
}

const byButton = (name: string | RegExp) =>
    screen.getByRole('button', { name });
const readout = () => screen.getByRole('region', { name: /Task logs/ });
const click = (name: string | RegExp) => fireEvent.click(byButton(name));
const stream = (n: number, batch: LogBatch) =>
    act(() => read.mock.calls[n][2](batch));

async function request(n: number) {
    await waitFor(() => expect(read).toHaveBeenCalledTimes(n + 1));
    return read.mock.calls[n][0];
}

async function results(n: number) {
    const input = await request(n);
    stream(n, open);
    stream(n, { ...stop, rows: [line] });
    return input.filter;
}

beforeEach(() => {
    useUserStore.setState({ user: { id: 'viewer' } as User });
    read.mockImplementation(() => new Promise(() => {}));
    vi.spyOn(TaskLogReader.prototype, 'read').mockImplementation(read);
});

test('clears results on denial and can request authorization again', async () => {
    const pending = Promise.withResolvers<void>();
    read.mockReturnValueOnce(pending.promise);
    show();
    await request(0);
    stream(0, open);
    stream(0, { ...progress, rows: [line] });
    expect(readout()).toHaveTextContent('invalid document');
    pending.reject(new LogReadError('FORBIDDEN'));
    await screen.findByText('Check again');
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByText(/invalid document/)).toBeNull();
    click('Check again');
    await request(1);
});

test('a submitted search is private, keeps spaces, cancels stale work and shows a compact field match', async () => {
    const router = show('&logLevels=ERROR,WARN');
    await request(0);
    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('data-private');
    fireEvent.change(input, { target: { value: 'é'.repeat(129) } });
    expect(byButton('Search')).toBeDisabled();
    fireEvent.change(input, { target: { value: 'ÉXAMPLE ' } });
    expect(read).toHaveBeenCalledOnce();
    fireEvent.submit(screen.getByRole('search'));
    expect(await request(1)).toMatchObject({
        task: 'acmeCo/demo',
        read: 'HISTORY',
        filter: { levels: ['ERROR', 'WARN'], text: 'ÉXAMPLE ' },
    });
    expect(read.mock.calls[0][1].aborted).toBe(true);
    expect(router.state.location.search).toBe(
        '?catalogName=acmeCo%2Fdemo&logLevels=ERROR,WARN'
    );
    stream(0, { ...stop, rows: [{ ...line, message: 'stale' }] });
    stream(1, open);
    const match = { ...line, matchExcerpt: line.fields.error };
    stream(1, {
        ...stop,
        rows: [
            { ...match, matchPath: '/fields/error' },
            { ...match, position: '1', matchPath: undefined },
        ],
    });
    const region = readout();
    expect(region).toHaveAttribute('data-private');
    expect(region).toHaveClass('ph-no-capture');
    expect(region).not.toHaveTextContent(/stale|invalid document|more data/);
    expect(region).toHaveTextContent('/fields/error');
    expect(region.querySelector('b')).toBeNull();
    expect(
        Array.from(region.querySelectorAll('mark'), (mark) => mark.textContent)
    ).toEqual(['Éxample ', 'Éxample ']);
    fireEvent.click(region.querySelector('summary')!);
    expect(
        await screen.findByText(/invalid document/, { selector: 'dd' })
    ).toBeInTheDocument();
    expect(region).toHaveTextContent(line.ts);
    act(() => useUserStore.setState({ user: { id: 'other' } as User }));
    expect(screen.queryByText(/invalid document/)).toBeNull();
    expect(screen.getByRole('searchbox')).toHaveValue('');
});

test.each([
    ['STALLED', 0, 'without advancing'],
    ['GAP', 0, 'gap in the journal'],
    ['EXHAUSTED', 1, '1 unreadable or oversized record skipped.'],
] as const)(
    'flags incomplete %s results',
    async (stoppedBy, skippedRecords, reason) => {
        show();
        await request(0);
        stream(0, open);
        stream(0, { ...stop, stoppedBy, skippedRecords });
        expect(screen.getByRole('alert')).toHaveTextContent(reason);
        expect(readout()).toHaveTextContent(
            'No matches in the logs scanned so far'
        );
    }
);

test.each([true, false])(
    'resumes a stopped search independently of the follow cursor (later hit %s)',
    async (hit) => {
        show('&logLevels=ERROR');
        await request(0);
        stream(0, open);
        stream(0, { ...progress, bytesRead: 1572864 });
        expect(screen.getByRole('progressbar')).toHaveAttribute(
            'aria-valuetext',
            '1.5 MiB read'
        );
        expect(readout()).toHaveTextContent('Searching logs…');
        const page = { bytesRead: 9 * 1024 * 1024, matches: 0 };
        const checkpoint = { ...cursor(45), page, reached: line.ts };
        stream(0, {
            ...progress,
            bytesRead: page.bytesRead,
            cursor: checkpoint,
        });
        expect(byButton('Follow')).toBeEnabled();
        click('Stop search');
        expect(read.mock.calls[0][1].aborted).toBe(true);
        expect(readout()).toHaveTextContent(
            'No matches in the logs scanned so far.'
        );
        expect(screen.queryByRole('progressbar')).toBeNull();
        byButton('Follow').focus();
        await userEvent.tab();
        expect(byButton('Continue searching')).toHaveFocus();
        click('Continue searching');
        expect((await request(1)).cursor).toEqual(checkpoint);
        expect(screen.queryByText('Continue searching')).toBeNull();
        expect(screen.getByRole('progressbar')).toHaveAttribute(
            'aria-valuetext',
            '9 MiB read, back to 02 Dec 04:32:07 UTC'
        );
        stream(1, {
            ...progress,
            cursor: checkpoint,
            bytesRead: 10 * 1024 * 1024,
        });
        expect(screen.getByRole('progressbar')).toHaveAttribute(
            'aria-valuetext',
            '10 MiB read, back to 02 Dec 04:32:07 UTC'
        );
        stream(1, { ...stop, rows: hit ? [line] : [] });
        expect(readout()).toHaveTextContent(
            hit
                ? 'invalid document'
                : 'No matches in retained logs for this range.'
        );
        click('Follow');
        expect(await request(2)).toMatchObject({
            cursor: cursor(100),
            read: 'FOLLOW',
        });
        click('Pause');
        expect(read.mock.calls[2][1].aborted).toBe(true);
        expect(byButton('Resume')).toBeEnabled();
        expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
        click('Resume');
        expect((await request(3)).cursor).toEqual(cursor(100));
        stream(3, { ...progress, cursor: cursor(101) });
        stream(3, { ...progress, cursor: cursor(103) });
        expect(screen.queryByRole('progressbar')).toBeNull();
        click('Pause');
        click('Resume');
        expect((await request(4)).cursor).toEqual(cursor(103));
    }
);

test('holds live results while reading a row and follows again once the open row is offscreen', async () => {
    show();
    await results(0);
    click('Follow');
    await request(1);
    stream(1, { ...progress, cursor: cursor(100) });

    const pane = readout();
    const inspected = pane.querySelector('details')!;
    fireEvent.click(inspected.querySelector('summary')!);
    await screen.findByText(/invalid document/, { selector: 'dd' });
    vi.spyOn(pane, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 900, 240)
    );
    const bounds = vi.spyOn(inspected, 'getBoundingClientRect');
    bounds.mockReturnValue(new DOMRect(0, 25, 900, 120));
    const append = (n: number) => {
        const position = String(BigInt(line.position) + BigInt(n));
        stream(1, {
            ...progress,
            cursor: cursor(100 + n),
            rows: [{ ...line, position, message: `new record ${n}` }],
        });
    };
    append(1);
    expect(pane).not.toHaveTextContent('new record 1');
    pane.scrollTop = 100;
    click('Show 1 newer');
    expect(pane.scrollTop).toBe(0);
    expect(pane).toHaveTextContent('new record 1');
    expect(inspected.open).toBe(true);

    bounds.mockReturnValue(new DOMRect(0, 260, 900, 120));
    append(2);
    expect(pane.querySelector('summary')).toHaveTextContent('new record 2');
    expect(screen.queryByRole('button', { name: /Show .* newer/ })).toBeNull();
    expect(read).toHaveBeenCalledTimes(2);
});

test('a level click isolates it, a timestamp centers a UTC window, and both are reversible', async () => {
    const router = show();
    await results(0);
    expect(screen.getByText('04:32:07')).toBeInTheDocument();
    click('Filter by WARN');
    expect(await results(1)).toMatchObject({ levels: ['WARN'] });
    const around = /Show five minutes around/;
    click(around);
    expect(await results(2)).toMatchObject({
        levels: ['WARN'],
        since: '2026-12-02T04:27:07.211Z',
        until: '2026-12-02T04:37:07.211Z',
    });
    expect(
        screen.queryByText(/invalid document/, { selector: 'dd' })
    ).toBeNull();
    click(around);
    expect((await results(3))?.until).toBeUndefined();
    click('Filter by WARN');
    expect(await results(4)).toMatchObject({ levels: [] });
    expect(router.state.location.search).toContain(
        '?catalogName=acmeCo%2Fdemo'
    );
});

test('level choices take effect while the picker stays open and do not submit a draft', async () => {
    const router = show();
    await request(0);
    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'unsent' } });
    click('All levels');
    const picker = within(
        screen.getByRole('dialog', { name: 'Filter by level' })
    );
    const choose = (name: string) =>
        fireEvent.click(picker.getByRole('button', { name }));
    choose('Warn');
    expect((await request(1)).filter?.levels).toEqual(['WARN']);
    expect(picker.getByRole('button', { name: 'Warn' })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    choose('Error');
    expect((await request(2)).filter).toEqual({ levels: ['ERROR', 'WARN'] });
    expect(read.mock.calls[1][1].aborted).toBe(true);
    expect(input).toHaveValue('unsent');
    expect(router.state.location.search).toContain('logLevels=ERROR%2CWARN');
    choose('Info');
    const trigger = byButton('Filter by level');
    expect(trigger).toHaveTextContent(/^$/);
    expect(trigger.querySelectorAll('svg')).toHaveLength(1);
    expect(trigger).toHaveAttribute(
        'title',
        'Filter by level (Error + Warn + Info)'
    );
    choose('Debug');
    expect(trigger).toHaveTextContent(/^$/);
    expect(trigger).toHaveAccessibleName('Filter by level');
    choose('Debug');
    choose('Info');
    expect(trigger).toHaveTextContent('Error + Warn');
});

test('keyboard search restores the applied query on Escape and clears it in one click', async () => {
    const router = show('&logLevels=INFO');
    await request(0);
    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('aria-keyshortcuts', '/');
    expect(input.closest('label')?.querySelector('kbd')).toHaveTextContent('/');
    fireEvent.keyDown(document.body, { key: '/' });
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: 'literal/source' } });
    click('Search');
    await request(1);
    fireEvent.change(input, { target: { value: 'draft' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('literal/source');
    click('Clear search');
    expect((await request(2)).filter).toEqual({ levels: ['INFO'] });
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(router.state.location.search).not.toContain('literal');
});

test('validates UTC bounds and follows from the latest head when leaving a fixed range', async () => {
    show();
    await request(0);
    click('Latest');
    expect(screen.queryByLabelText(/From · UTC/)).toBeNull();
    click('Custom range');
    const setTime = (label: RegExp, value: string) =>
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
    setTime(/From · UTC/, '2026-12-01T23:15');
    setTime(/Before · UTC/, '2026-12-01T22:00');
    expect(byButton('Apply time')).toBeDisabled();
    setTime(/Before · UTC/, '2026-12-02T00:15');
    click('Apply time');
    expect((await request(1)).filter).toMatchObject({
        since: '2026-12-01T23:15:00.000Z',
        until: '2026-12-02T00:15:00.000Z',
    });
    click('1 hour');
    expect(byButton('Last hour')).not.toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    stream(1, progress);
    stream(1, {
        ...stop,
        rows: [
            { ...line, ts: '2026-12-02T00:02:07Z' },
            { ...line, position: '20', ts: '2026-12-01T23:30:00Z' },
        ],
    });
    const pane = readout();
    expect(pane).toHaveTextContent('02 Dec 00:02:07');
    expect(pane).toHaveTextContent('01 Dec 23:30:00');
    click('Follow');
    expect(await results(2)).toEqual({ levels: [] });
    expect(await request(3)).toMatchObject({
        read: 'FOLLOW',
        cursor: cursor(100),
    });
});

test.each(['pause', 'hide'])(
    'Back respects a %s during a live filter change',
    async (action) => {
        const router = show();
        await results(0);
        click('Follow');
        await request(1);
        click('Filter by WARN');
        await request(2);
        const hidden = vi.spyOn(document, 'hidden', 'get');
        if (action === 'hide') {
            hidden.mockReturnValue(true);
            fireEvent(document, new Event('visibilitychange'));
        }
        stream(2, open);
        stream(2, stop);
        if (action === 'pause') {
            await request(3);
            click('Pause');
        }
        hidden.mockRestore();
        fireEvent(document, new Event('visibilitychange'));
        expect(byButton('Resume')).toBeEnabled();
        await act(() => router.navigate(-1));
        await results(action === 'pause' ? 4 : 3);
        expect(byButton('Follow')).toBeEnabled();
    }
);
