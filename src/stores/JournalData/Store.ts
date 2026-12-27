import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import produce from 'immer';

import { authorizeCollection, authorizeTask } from 'src/utils/dataPlane-utils';
import { devtoolsOptions } from 'src/utils/store-utils';

// TODO: Remove the action, getAuthToken, from the store. Store actions
//   should be limited to simple functions that set or manipulate state.
interface JournalState {
    collectionBrokerAddress: string;
    collectionBrokerToken: string;
    getAuthToken: (
        accessToken: string,
        catalogName: string,
        isCollection?: boolean
    ) => Promise<void>;
    opsLogsJournal: string;
    resetState: () => void;
    taskBrokerAddress: string;
    taskBrokerToken: string;
    taskReactorAddress: string;
}

const getInitialState = (): Pick<
    JournalState,
    | 'collectionBrokerAddress'
    | 'collectionBrokerToken'
    | 'opsLogsJournal'
    | 'taskBrokerAddress'
    | 'taskBrokerToken'
    | 'taskReactorAddress'
> => ({
    collectionBrokerAddress: '',
    collectionBrokerToken: '',
    opsLogsJournal: '',
    taskBrokerAddress: '',
    taskBrokerToken: '',
    taskReactorAddress: '',
});

const useJournalStore = create<JournalState>()(
    devtools((set) => {
        return {
            ...getInitialState(),

            getAuthToken: async (accessToken, catalogName, isCollection) => {
                if (isCollection) {
                    const response = await authorizeCollection(
                        accessToken,
                        catalogName
                    );

                    set(
                        produce((state: JournalState) => {
                            state.collectionBrokerAddress =
                                response.brokerAddress;
                            state.collectionBrokerToken = response.brokerToken;
                        }),
                        false,
                        'getCollectionAuthToken'
                    );

                    return;
                }

                const response = await authorizeTask(accessToken, catalogName);

                set(
                    produce((state: JournalState) => {
                        state.opsLogsJournal = response.opsLogsJournal;

                        state.taskBrokerAddress = response.brokerAddress;
                        state.taskBrokerToken = response.brokerToken;
                        state.taskReactorAddress = response.reactorAddress;
                    }),
                    false,
                    'getTaskAuthToken'
                );
            },

            resetState: () => {
                set(getInitialState(), false, 'resetState');
            },
        };
    }, devtoolsOptions('journal'))
);

export default useJournalStore;
