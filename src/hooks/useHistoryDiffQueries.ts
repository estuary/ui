import type { UseHistoryDiffFindResponse } from 'src/hooks/searchParams/types';

import { useMemo } from 'react';

import { useUnmount } from 'react-use';

import {
    usePublicationHistory,
    usePublicationSpecs,
} from 'src/api/gql/publicationHistory';
import { GlobalSearchParams } from 'src/hooks/searchParams/useGlobalSearchParams';
import { useHistoryDiff } from 'src/hooks/searchParams/useHistoryDiff';

// This hook originally came about when it helped map the query params to their
//  original/modified naming. After upating the query params I am still leaving this
//  around so that the queries, finds, and set are all kept in sync
export function useHistoryDiffQueries() {
    const { setQuery, ...diffQueryParams } = useHistoryDiff();

    const pubSpecs = usePublicationSpecs(
        diffQueryParams.catalogName,
        diffQueryParams.originalPubId,
        diffQueryParams.modifiedPubId
    );

    const pubHistory = usePublicationHistory(diffQueryParams.catalogName);

    useUnmount(() => {
        setQuery({
            [GlobalSearchParams.DIFF_VIEW_MODIFIED]: null,
            [GlobalSearchParams.DIFF_VIEW_ORIGINAL]: null,
        });
    });

    return useMemo<UseHistoryDiffFindResponse>(
        () => ({
            ...diffQueryParams,
            pubSpecs,
            pubHistory,
            findModifiedPublication: (publication) =>
                publication.publicationId === diffQueryParams.modifiedPubId,
            findOriginalPublication: (publication) =>
                publication.publicationId === diffQueryParams.originalPubId,
            updateSelections: (settings) => {
                setQuery({
                    [GlobalSearchParams.DIFF_VIEW_MODIFIED]:
                        settings.modifiedPubId,
                    [GlobalSearchParams.DIFF_VIEW_ORIGINAL]:
                        settings.originalPubId,
                });
            },
        }),
        [pubHistory, pubSpecs, diffQueryParams, setQuery]
    );
}
