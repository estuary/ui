import { Box, IconButton, useTheme } from '@mui/material';

import {
    FastArrowLeft,
    FastArrowRight,
    NavArrowLeft,
    NavArrowRight,
} from 'iconoir-react';
import { useLeaf } from 'react-semantic-tree';

interface TablePaginationActionsProps {
    count: number;
    page: number;
    rowsPerPage: number;
    onPageChange: (
        event: React.MouseEvent<HTMLButtonElement>,
        newPage: number
    ) => void;
}

function TablePaginationActions(props: TablePaginationActionsProps) {
    const theme = useTheme();
    const { count, page, rowsPerPage, onPageChange } = props;

    const { ref: firstRef } = useLeaf('First Page', {
        page,
        rowsPerPage,
        targetPage: 0,
    });
    const { ref: previousRef } = useLeaf('Previous Page', {
        page,
        rowsPerPage,
        targetPage: page - 1,
    });
    const { ref: nextRef } = useLeaf('Next Page', {
        page,
        rowsPerPage,
        targetPage: page + 1,
    });
    const { ref: lastRef } = useLeaf('Last Page', {
        page,
        rowsPerPage,
        targetPage: Math.max(0, Math.ceil(count / rowsPerPage) - 1),
    });

    const handlers = {
        firstPageButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            onPageChange(event, 0);
        },
        backButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            onPageChange(event, page - 1);
        },
        nextButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            onPageChange(event, page + 1);
        },
        lastPageButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            onPageChange(
                event,
                Math.max(0, Math.ceil(count / rowsPerPage) - 1)
            );
        },
    };

    return (
        <Box sx={{ flexShrink: 0, ml: 2.5 }}>
            <IconButton
                ref={firstRef}
                onClick={handlers.firstPageButtonClick}
                disabled={page === 0}
                aria-label="first page"
                sx={{ color: theme.palette.text.primary }}
            >
                {theme.direction === 'rtl' ? (
                    <FastArrowRight />
                ) : (
                    <FastArrowLeft />
                )}
            </IconButton>

            <IconButton
                ref={previousRef}
                onClick={handlers.backButtonClick}
                disabled={page === 0}
                aria-label="previous page"
                sx={{ color: theme.palette.text.primary }}
            >
                {theme.direction === 'rtl' ? (
                    <NavArrowRight />
                ) : (
                    <NavArrowLeft />
                )}
            </IconButton>

            <IconButton
                ref={nextRef}
                onClick={handlers.nextButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="next page"
                sx={{ color: theme.palette.text.primary }}
            >
                {theme.direction === 'rtl' ? (
                    <NavArrowLeft />
                ) : (
                    <NavArrowRight />
                )}
            </IconButton>

            <IconButton
                ref={lastRef}
                onClick={handlers.lastPageButtonClick}
                disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                aria-label="last page"
                sx={{ color: theme.palette.text.primary }}
            >
                {theme.direction === 'rtl' ? (
                    <FastArrowLeft />
                ) : (
                    <FastArrowRight />
                )}
            </IconButton>
        </Box>
    );
}

export default TablePaginationActions;
