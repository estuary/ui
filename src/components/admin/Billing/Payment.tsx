import type { PaymentState } from 'src/components/admin/Billing/usePayment';

import { useRef, useState } from 'react';

import { Box, Divider, Skeleton, Typography } from '@mui/material';

import { Branch } from 'react-semantic-tree';

import { BillingContactSection } from 'src/components/admin/Billing/BillingContactSection';
import { PaymentMethods } from 'src/components/admin/Billing/PaymentMethods';
import { TaxExemptionNote } from 'src/components/admin/Billing/TaxExemptionNote';
import CardWrapper from 'src/components/shared/CardWrapper';

export function Payment({ details, internal }: PaymentState) {
    const heading = useRef<HTMLHeadingElement>(null);
    const [managing, setManaging] = useState(false);

    if (internal) return null;

    return (
        <section aria-label="Payment">
            <CardWrapper disableMinWidth sx={{ p: 0, rowGap: 0 }}>
                <Typography
                    component="h2"
                    ref={heading}
                    tabIndex={-1}
                    sx={{
                        px: { xs: 2, sm: 3 },
                        pt: 2,
                        fontSize: 16,
                        fontWeight: 600,
                    }}
                >
                    {managing ? 'Payment methods' : 'Payment'}
                </Typography>
                {details ? (
                    <>
                        <PaymentMethods
                            details={details}
                            managing={managing}
                            onToggle={() => {
                                setManaging(!managing);
                                heading.current?.focus();
                            }}
                        />
                        {!managing ? (
                            <>
                                <Divider />
                                <BillingContactSection
                                    tenant={details.tenant}
                                    contact={details.contact}
                                    canEdit={details.canEdit}
                                />
                            </>
                        ) : null}
                    </>
                ) : (
                    <Skeleton sx={{ mx: 3, my: 2 }} width="60%" />
                )}
            </CardWrapper>
            {!managing && details ? (
                <Box sx={{ mt: 1 }}>
                    <Branch label="Billing Contact">
                        <TaxExemptionNote />
                    </Branch>
                </Box>
            ) : null}
        </section>
    );
}
