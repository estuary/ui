import type { PublicDataPlane } from 'src/components/onboarding/DataPlanePicker/dataPlaneMetadata';

import { AU, BR, IE, US } from 'country-flag-icons/string/3x2';

import { groupDataPlanes } from 'src/components/onboarding/DataPlanePicker/dataPlaneMetadata';

const plane = (
    cloudProvider: PublicDataPlane['cloudProvider'],
    region: string,
    cluster = 'c1'
): PublicDataPlane => ({
    name: `ops/dp/public/${cloudProvider.toLowerCase()}-${region}-${cluster}`,
    cloudProvider,
    region,
    tag: cluster,
});

const summarize = (planes: PublicDataPlane[]) =>
    groupDataPlanes(planes).map(({ label, choices }) => [
        label,
        choices.map((choice) => [choice.label, choice.flag, choice.detail]),
    ]);

describe('groupDataPlanes', () => {
    test('groups and orders production planes', () => {
        expect(
            summarize([
                plane('AWS', 'ap-southeast-2'),
                plane('AWS', 'eu-west-1'),
                plane('AWS', 'us-east-1', 'c1'),
                plane('AWS', 'us-east-1', 'c2'),
                plane('AWS', 'us-west-2'),
                // Azure plane names may start with `az-`; the suffix comes from `tag`.
                {
                    ...plane('AZURE', 'centralus', 'c1'),
                    name: 'ops/dp/public/az-centralus-c1',
                },
                {
                    ...plane('AZURE', 'centralus', 'c2'),
                    name: 'ops/dp/public/az-centralus-c2',
                },
                plane('GCP', 'us-central1'),
            ])
        ).toEqual([
            [
                'Amazon Web Services',
                [
                    ['US East (N. Virginia)', US, 'us-east-1 · c1'],
                    ['US East (N. Virginia)', US, 'us-east-1 · c2'],
                    ['Europe (Ireland)', IE, 'eu-west-1'],
                    ['US West (Oregon)', US, 'us-west-2'],
                    ['Asia Pacific (Sydney)', AU, 'ap-southeast-2'],
                ],
            ],
            [
                'Google Cloud Platform',
                [['US Central (Iowa)', US, 'us-central1']],
            ],
            [
                'Microsoft Azure',
                [
                    ['Central US (Iowa)', US, 'centralus · c1'],
                    ['Central US (Iowa)', US, 'centralus · c2'],
                ],
            ],
        ]);
    });

    test('sorts unranked regions and providers last, by code', () => {
        expect(
            summarize([
                plane('LOCAL', 'cluster'),
                plane('AWS', 'xx-moon-1'),
                plane('AWS', 'sa-east-1'),
                plane('AWS', 'us-west-2'),
            ])
        ).toEqual([
            [
                'Amazon Web Services',
                [
                    ['US West (Oregon)', US, 'us-west-2'],
                    ['South America (São Paulo)', BR, 'sa-east-1'],
                    ['xx-moon-1', undefined, ''],
                ],
            ],
            ['Local', [['cluster', undefined, '']]],
        ]);
    });
});
