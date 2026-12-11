import type {
    PublicationHistoryItem,
    usePublicationHistory,
    usePublicationSpecs,
} from 'src/api/gql/publicationHistory';

type UseHistoryDiffFindFunction = (
    publication: PublicationHistoryItem
) => boolean;

export interface UseHistoryDiffFindResponse {
    catalogName: string | undefined;
    originalPubId: string | null;
    modifiedPubId: string | null;

    pubSpecs: ReturnType<typeof usePublicationSpecs>;
    pubHistory: ReturnType<typeof usePublicationHistory>;

    findModifiedPublication: UseHistoryDiffFindFunction;
    findOriginalPublication: UseHistoryDiffFindFunction;
    updateSelections: (settings: {
        originalPubId: string | null;
        modifiedPubId: string | null;
    }) => void;
}
