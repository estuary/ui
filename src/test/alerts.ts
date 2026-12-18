import type { Schema } from 'src/types';

import { billingGraphql } from 'src/test/billing';
import { HttpResponse, server } from 'src/test/server/test-server';

export const unavailable = () =>
    HttpResponse.json<{ errors: { message: string }[] }>({
        errors: [{ message: 'Unavailable' }],
    });

// Stores the config of `acme/`. A write replaces all of it, as on the server.
export const handleAlertConfig = (config?: Schema) => {
    const stored = { config, reads: 0, writes: 0 };

    server.use(
        billingGraphql.query('AlertConfigs', () => {
            stored.reads++;
            return HttpResponse.json({
                data: {
                    alertConfigs: {
                        __typename: 'AlertConfigEntryConnection',
                        edges: stored.config
                            ? [
                                  {
                                      __typename: 'AlertConfigEntryEdge',
                                      node: {
                                          __typename: 'AlertConfigEntry',
                                          id: '1',
                                          catalogPrefixOrName: 'acme/',
                                          config: stored.config,
                                          createdAt: '2026-11-01T00:00:00Z',
                                          updatedAt: '2026-11-01T00:00:00Z',
                                          detail: null,
                                          lastModifiedBy: null,
                                          effective: {
                                              __typename:
                                                  'EffectiveAlertConfig',
                                              config: stored.config,
                                              provenance: [],
                                          },
                                      },
                                  },
                              ]
                            : [],
                        pageInfo: {
                            __typename: 'PageInfo',
                            endCursor: null,
                            hasNextPage: false,
                        },
                    },
                },
            });
        }),
        billingGraphql.mutation(
            'UpdateAlertConfigMutation',
            ({ variables }) => {
                stored.writes++;
                stored.config = variables.config;
                return HttpResponse.json({
                    data: {
                        updateAlertConfig: {
                            __typename: 'UpdateAlertConfigResult',
                            catalogPrefixOrName: variables.catalogPrefixOrName,
                        },
                    },
                });
            }
        )
    );

    return stored;
};
