import { Table, TableBody, TablePagination, TableRow } from '@mui/material';

import { fireEvent, render, screen } from '@testing-library/react';
import { Branch, SemanticConfig } from 'react-semantic-tree';
import { describe, expect, it, vi } from 'vitest';

import Card from 'src/components/connectors/Grid/cards/Card';
import { PaginationMenuItem } from 'src/components/shared/Semantic/PaginationMenuItem';
import { SemanticMenuSurface } from 'src/components/shared/Semantic/Select';

// These exercise actual MUI portals and nested leaves, where a ref alone is
// insufficient to guarantee correct semantic paths or distinct click events.
describe('semantic list controls', () => {
    it('preserves list context when choosing a page size in a portal', () => {
        const adapter = vi.fn();
        const onRowsPerPageChange = vi.fn();
        render(
            <SemanticConfig adapter={adapter}>
                <Branch label="Captures">
                    <Table>
                        <TableBody>
                            <TableRow>
                                <TablePagination
                                    count={100}
                                    page={0}
                                    rowsPerPage={10}
                                    rowsPerPageOptions={[10, 25]}
                                    onPageChange={() => {}}
                                    onRowsPerPageChange={onRowsPerPageChange}
                                    slots={{ menuItem: PaginationMenuItem }}
                                    slotProps={{
                                        select: {
                                            MenuProps: {
                                                slotProps: {
                                                    paper: {
                                                        component:
                                                            SemanticMenuSurface,
                                                    },
                                                },
                                            },
                                        },
                                    }}
                                />
                            </TableRow>
                        </TableBody>
                    </Table>
                </Branch>
            </SemanticConfig>
        );
        fireEvent.mouseDown(screen.getByRole('combobox'));
        fireEvent.click(screen.getByRole('option', { name: '25' }));
        expect(onRowsPerPageChange).toHaveBeenCalledOnce();
        expect(adapter).toHaveBeenCalledWith(
            ['Captures', 'Rows Per Page'],
            expect.objectContaining({ eventType: 'click', rowsPerPage: 25 })
        );
    });

    it('distinguishes connector selection from its nested docs link', () => {
        const adapter = vi.fn();
        const select = vi.fn();
        render(
            <SemanticConfig adapter={adapter}>
                <Branch label="Connector Selection">
                    <Card
                        connectorId="connector-1"
                        connectorTitle="PostgreSQL"
                        Title={<span>PostgreSQL</span>}
                        Detail={null}
                        Logo={null}
                        docsUrl="https://docs.estuary.dev/"
                        clickHandler={select}
                    />
                </Branch>
            </SemanticConfig>
        );
        fireEvent.click(screen.getByText('Docs'));
        expect(select).not.toHaveBeenCalled();
        expect(adapter.mock.calls.map(([path]) => path)).toEqual([
            ['Connector Selection', 'Docs'],
        ]);
        adapter.mockClear();
        fireEvent.click(screen.getByText('PostgreSQL'));
        expect(select).toHaveBeenCalledOnce();
        expect(adapter).toHaveBeenCalledWith(
            ['Connector Selection', 'Select Connector'],
            expect.objectContaining({
                connectorId: 'connector-1',
                connectorTitle: 'PostgreSQL',
                eventType: 'click',
            })
        );
    });
});
