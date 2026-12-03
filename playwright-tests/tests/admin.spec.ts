import { AuthProps } from '../helpers/types';
import { USERS } from '../helpers/users';
import { defaultPageSetup } from '../helpers/utils';
import { expect, Page, test } from '@playwright/test';

const invalidEmail = 'Fake_Invalid_Email';
const testTokens = ['test token 1', 'test token 2', 'test token 3'];

test.describe.serial('Admin:', () => {
    const uuid = crypto.randomUUID().split('-')[0];

    let authProps: AuthProps;
    let page: Page;
    test.beforeAll(async ({ browser }) => {
        page = await browser.newPage();
        authProps = await defaultPageSetup(page, test, USERS.admin);

        // The nav item only has a label while the nav is collapsed
        await page.getByRole('link', { name: 'Admin', exact: true }).click();
    });

    test.describe('Account Access', () => {
        test.beforeAll(async () => {
            await page.getByRole('tab', { name: 'Account Access' }).click();
        });

        test('Organization table shows user has admin access', async () => {
            const table = await page.getByLabel(
                'Organization Membership Table'
            );
            await expect(table).toContainText(authProps.name);
            await expect(table).toContainText('admin');
            await expect(table).toContainText(authProps.tenant);
        });

        test('default data sharing with support', async () => {
            const table = await page.getByLabel('Data Sharing Table');
            await expect(table).toContainText(authProps.tenant);
            await expect(table).toContainText('estuary_support');
        });
    });

    test.describe('Settings', () => {
        test.beforeAll(async () => {
            await page.getByRole('tab', { name: 'Settings' }).click();
        });

        test('The authProps.tenant will be preselected', async () => {
            await expect(
                page.getByLabel('Prefix', { exact: true })
            ).toHaveValue(`${authProps.tenant}/`);
        });

        test('Organization Notifications Table', async () => {
            await expect(
                page.getByText('Organization Notifications')
            ).toBeVisible();
            await expect(
                page
                    .getByRole('columnheader', { name: 'Catalog Prefix' })
                    .first()
            ).toBeVisible();
            await expect(
                page
                    .getByRole('columnheader', { name: 'Notification Method' })
                    .first()
            ).toBeVisible();
            await expect(
                page.getByRole('columnheader', { name: 'Actions' }).first()
            ).toBeVisible();
        });

        test('Collection Storage Table', async () => {
            await expect(page.getByText('Collection Storage')).toBeVisible();
            await expect(
                page
                    .getByRole('columnheader', { name: 'Catalog Prefix' })
                    .first()
            ).toBeVisible();
            await expect(
                page.getByRole('columnheader', { name: 'Data Planes' }).first()
            ).toBeVisible();
            await expect(
                page
                    .getByRole('columnheader', { name: 'Primary Store' })
                    .first()
            ).toBeVisible();
            await expect(
                page
                    .getByRole('columnheader', { name: 'Storage Prefix' })
                    .first()
            ).toBeVisible();
        });

        test('Data Planes Table', async () => {
            await expect(
                page.locator('div').filter({ hasText: /^Data Planes$/ })
            ).toBeVisible();
            await expect(
                page.getByRole('columnheader', { name: 'Name' }).first()
            ).toBeVisible();
            await expect(
                page.getByRole('columnheader', { name: 'Region' }).first()
            ).toBeVisible();
            await expect(
                page.getByRole('columnheader', { name: 'IPv4' }).first()
            ).toBeVisible();
        });
    });

    test.describe('Billing', () => {
        test.beforeAll(async () => {
            await page.getByRole('tab', { name: 'Billing' }).click();
        });

        test('shows details about the free tier', async () => {
            await expect(page.locator('#root')).toContainText(
                'The free tier lets you try Estuary with up to 2 tasks and 10GB per month'
            );
        });

        test('shows the authProps.tenant in the selector', async () => {
            await expect(
                page.getByRole('combobox', { name: 'Prefix' })
            ).toHaveValue(`${authProps.tenant}/`);
        });
    });

    test.describe('Cli-API', () => {
        const createDialog = () =>
            page.getByRole('dialog', { name: 'Create Refresh Token' });

        // The dialog shows the new token in place of its form, so each token
        // needs the dialog opened again
        const createToken = async (label: string) => {
            await page
                .getByRole('button', { name: 'Create Refresh Token' })
                .click();
            await createDialog().getByLabel('Label').fill(label);
            await createDialog()
                .getByRole('button', { name: 'Create', exact: true })
                .click();
            await expect(
                createDialog().getByText('Copy this refresh token now')
            ).toBeVisible();
            await createDialog().getByRole('button', { name: 'Close' }).click();
            await expect(createDialog()).not.toBeVisible();
        };

        test.beforeAll(async () => {
            await page.getByRole('tab', { name: 'CLI-API' }).click();
        });

        test('The token table should be empty', async () => {
            await expect(page.getByRole('table')).toContainText(
                'No refresh tokens found.'
            );
        });

        test('can create tokens', async () => {
            for (const testToken of testTokens) {
                await createToken(testToken);
                await expect(page.getByRole('table')).toContainText(testToken);
            }
        });

        test.describe('can remove all tokens', () => {
            testTokens.forEach((testToken) => {
                test(`${testToken} removed`, async () => {
                    await page
                        .getByRole('row', { name: testToken })
                        .getByRole('button', { name: 'Remove' })
                        .click();
                    await page
                        .getByRole('dialog')
                        .filter({ hasText: 'Remove Refresh Token' })
                        .getByRole('button', { name: 'Remove' })
                        .click();
                    await expect(page.getByRole('table')).not.toContainText(
                        testToken
                    );
                });
            });
        });

        test('after all removed table should be empty', async () => {
            await expect(page.getByRole('table')).toContainText(
                'No refresh tokens found.'
            );
        });
    });
});
