import type { OpsLogFlowDocument } from 'src/types';

import { useJournalDataLogsStore } from 'src/stores/JournalData/Logs/Store';

const log = (uuid: string) =>
    ({ _meta: { uuid }, message: uuid }) as unknown as OpsLogFlowDocument;

test('older logs stay finished when newer logs arrive', () => {
    const { addNewDocuments } = useJournalDataLogsStore.getState();

    addNewDocuments([[0, 100], [log('a')]]);
    addNewDocuments([[100, 200], [log('b')]]);

    expect(useJournalDataLogsStore.getState()).toMatchObject({
        documents: [log('a'), log('b')],
        oldestParsed: 0,
        newestParsed: 200,
        olderFinished: true,
    });
});
