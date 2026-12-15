import { JournalClient } from 'src/services/gazette/journalClient';
import { JournalSelector } from 'src/services/gazette/selector';

const listCollectionJournals = () =>
    new JournalClient(new URL('https://example.test/'), 'test-token').list(
        new JournalSelector().collection('acmeCo/greetings')
    );

describe('JournalClient.list', () => {
    test('merges frames across network chunks', async () => {
        const journals = Array.from({ length: 32 }, (_, index) => ({
            spec: { name: `acmeCo/greetings/journal-${index}` },
            modRevision: `${index + 1}`,
            route: {
                primary: 0,
                members: [{ zone: 'test', suffix: `${index}` }],
            },
        }));
        const header = { etcd: { revision: '123' } };
        const firstFrame = JSON.stringify({
            result: { status: 'OK', header, journals: journals.slice(0, 25) },
        });
        const body = new TextEncoder().encode(
            `${firstFrame}\n${JSON.stringify({
                result: { journals: journals.slice(25) },
            })}\n`
        );

        // Split the body mid-frame and mid-newline so frames span chunks.
        const boundaries = [
            0,
            17,
            firstFrame.length,
            firstFrame.length + 2,
            body.length,
        ];

        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
            new Response(
                new ReadableStream<Uint8Array>({
                    start(controller) {
                        for (
                            let index = 1;
                            index < boundaries.length;
                            index++
                        ) {
                            controller.enqueue(
                                body.slice(
                                    boundaries[index - 1],
                                    boundaries[index]
                                )
                            );
                        }
                        controller.close();
                    },
                })
            )
        );

        const response = await listCollectionJournals();

        expect(response.unwrap()).toEqual({ status: 'OK', header, journals });
    });

    test('fails on an error frame after the first frame', async () => {
        const error = {
            grpcCode: 4,
            httpCode: 504,
            message: 'context deadline exceeded',
            httpStatus: 'Gateway Timeout',
        };
        const body = [
            {
                result: {
                    journals: [
                        { spec: { name: 'acmeCo/greetings/journal-0' } },
                    ],
                },
            },
            { error },
        ]
            .map((frame) => `${JSON.stringify(frame)}\n`)
            .join('');

        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(body));

        const response = await listCollectionJournals();

        expect(response.unwrap_err().body).toEqual(error);
    });
});
