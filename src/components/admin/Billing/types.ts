export interface AdminBillingProps {
    showAddPayment?: boolean;
}

export interface PaymentProps {
    tenant: string;
    canEdit: boolean;
    consumeAddRequest?: () => void;
}
