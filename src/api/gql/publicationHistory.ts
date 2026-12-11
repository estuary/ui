import type { PublicationHistoryQueryQuery } from 'src/gql-types/graphql';

import { useMemo } from 'react';

import { useQuery } from 'urql';

import { useAllPages } from 'src/api/gql/useAllPages';
import { graphql } from 'src/gql-types';

const PublicationHistoryQuery = graphql(`
    query PublicationHistoryQuery($catalogName: Name!, $after: String) {
        liveSpecs(by: { names: [$catalogName] }, first: 1) {
            edges {
                node {
                    catalogName
                    publicationHistory(first: 100, after: $after) {
                        edges {
                            cursor
                            node {
                                publicationId
                                publishedAt
                                detail
                                userEmail
                            }
                        }
                        pageInfo {
                            hasNextPage
                            endCursor
                        }
                    }
                }
            }
        }
    }
`);

const PublicationSpecsQuery = graphql(`
    query PublicationSpecsQuery(
        $catalogName: Name!
        $modifiedPubId: Id!
        $originalPubId: Id!
        $hasOriginal: Boolean!
    ) {
        liveSpecs(by: { names: [$catalogName] }, first: 1) {
            edges {
                node {
                    catalogName
                    modified: publicationForId(id: $modifiedPubId) {
                        publicationId
                        model
                    }
                    original: publicationForId(id: $originalPubId)
                        @include(if: $hasOriginal) {
                        publicationId
                        model
                    }
                }
            }
        }
    }
`);

export type PublicationHistoryItem = NonNullable<
    PublicationHistoryQueryQuery['liveSpecs']['edges'][number]['node']['publicationHistory']
>['edges'][number]['node'];

const EMPTY_HISTORY = {
    edges: [],
    pageInfo: { hasNextPage: false, endCursor: null },
};

// Every publication of the spec, newest first. Null while loading.
export function usePublicationHistory(catalogName?: string) {
    const { data, loading, error } = useAllPages(PublicationHistoryQuery, {
        variables: { catalogName: catalogName ?? '' },
        getConnection: (result) =>
            result.liveSpecs.edges[0]?.node.publicationHistory ?? EMPTY_HISTORY,
        transform: (node) => node,
        pause: !catalogName,
    });

    const publications = useMemo(
        () => (loading ? null : [...data].reverse()),
        [data, loading]
    );

    return { publications, loading, error };
}

// Fetches both specs for a history item in one query,
// as separate queries can get each other's results
export function usePublicationSpecs(
    catalogName?: string,
    originalPubId?: string | null,
    modifiedPubId?: string | null
) {
    const [{ data, fetching, error }] = useQuery({
        query: PublicationSpecsQuery,
        variables: {
            catalogName: catalogName ?? '',
            modifiedPubId: modifiedPubId ?? '',
            // required even when skipped
            originalPubId: originalPubId ?? modifiedPubId ?? '',
            hasOriginal: Boolean(originalPubId),
        },
        pause: !catalogName || !modifiedPubId,
    });

    // if either catalogName or modifiedPubId is missing,
    // we can't fetch the specs, so return an empty result
    if (!catalogName || !modifiedPubId) {
        return {
            original: null,
            modified: null,
            fetching: false,
            error: undefined,
        };
    }

    const node = data?.liveSpecs.edges[0]?.node;

    return {
        original: node?.original?.model ?? null,
        modified: node?.modified?.model ?? null,
        fetching,
        error,
    };
}
