import type { BillingContact } from 'src/utils/billing-contact-utils';

import { useState } from 'react';

import { Box, Button, Typography } from '@mui/material';

import { useLeaf, withBranch } from 'react-semantic-tree';

import { BillingContactDialog } from 'src/components/admin/Billing/BillingContactDialog';
import { PaymentSummaryRow } from 'src/components/admin/Billing/PaymentSummaryRow';
import {
    formatAddress,
    getContactStatus,
    getMissingContactFields,
} from 'src/utils/billing-contact-utils';

const actionLabels = {
    complete: 'Edit',
    incomplete: 'Finish',
    missing: 'Add billing contact',
};

interface Props {
    tenant: string;
    contact: BillingContact;
    canEdit: boolean;
}

function ContactRow({ tenant, contact, canEdit }: Props) {
    const { ref: semanticEditBillingContactRef } = useLeaf(
        'Edit Billing Contact'
    );
    const [editing, setEditing] = useState(false);
    const status = getContactStatus(contact);
    const address = formatAddress(contact.address);
    const email = contact.emails[0];

    return (
        <PaymentSummaryRow
            label="Billing contact"
            action={
                canEdit ? (
                    <Button
                        ref={semanticEditBillingContactRef}
                        variant="text"
                        onClick={() => setEditing(true)}
                    >
                        {actionLabels[status]}
                    </Button>
                ) : null
            }
        >
            {status === 'missing' ? (
                <Typography>
                    {canEdit
                        ? 'Add the legal name and address to show on invoices and receipts.'
                        : `Someone who can edit billing for ${tenant} can add the name and address shown on invoices.`}
                </Typography>
            ) : (
                <>
                    {contact.name || email ? (
                        <Typography>
                            <span>{contact.name}</span>
                            {contact.name && email ? (
                                <Box
                                    component="span"
                                    sx={{
                                        display: { xs: 'none', sm: 'inline' },
                                    }}
                                >
                                    {' '}
                                    ·{' '}
                                </Box>
                            ) : null}
                            <Box
                                component="span"
                                sx={{ display: { xs: 'block', sm: 'inline' } }}
                            >
                                {email}
                            </Box>
                        </Typography>
                    ) : null}
                    {address ? (
                        <Typography sx={{ fontSize: 13, opacity: 0.8 }}>
                            {address}
                        </Typography>
                    ) : null}
                    {status === 'incomplete' ? (
                        <Typography
                            sx={{ fontSize: 13, color: 'warning.main' }}
                        >
                            Missing{' '}
                            {getMissingContactFields(contact).join(', ')}
                        </Typography>
                    ) : null}
                </>
            )}
            {canEdit && editing ? (
                <BillingContactDialog
                    open
                    tenant={tenant}
                    contact={contact}
                    mode="edit"
                    onClose={() => setEditing(false)}
                    onSaved={() => setEditing(false)}
                />
            ) : null}
        </PaymentSummaryRow>
    );
}

export const BillingContactSection = withBranch('Billing Contact')(ContactRow);
