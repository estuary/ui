import { CommonMessages } from 'src/lang/en-US/CommonMessages';

export const AdminPage: Record<string, string> = {
    'admin.roles.message': `These are all the ${CommonMessages['terms.permissions']} that are currently provisioned. An administrator can update them in the {docLink}.`,
    'admin.roles.message.docLink': `authorization settings`,
    'admin.roles.message.docPath': `https://go.estuary.dev/provision`,

    'admin.cli_api.refreshToken.dialog.alert.tokenEncodingFailed': `An issue was encountered displaying your token. Please generate a new token.`,

    'admin.grants.confirmation.alert': `Access to all items will be removed and this action cannot be undone. Please review the list to continue.`,

    'admin.tabs.users': `Account Access`,
    'admin.tabs.api': `CLI-API`,
    'admin.tabs.billing': `Billing`,
    'admin.tabs.settings': `Settings`,

    // Storage Mappings
    'storageMappings.header': `Collection Storage`,
    'storageMappings.message': `Create a Storage Mapping to govern where your data is stored. The primary storage mapping is where new data is written to, both primary and other storage mappings are used to read existing data from.`,

    // Create dialog
    'storageMappings.dialog.create.description': `Add a new storage location for your collection data. For information and access requirements, see the {docLink}.`,
    'storageMappings.dialog.create.description.docPath': `https://docs.estuary.dev/getting-started/installation/#configuring-your-cloud-storage-bucket-for-use-with-flow`,
    'storageMappings.dialog.create.description.docLink': `documentation`,
};
