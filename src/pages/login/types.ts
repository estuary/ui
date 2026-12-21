import type { BaseComponentProps } from 'src/types';

export interface LoginWrapperProps extends BaseComponentProps {
    isRegister: boolean;
    tabIndex: number;
    handleChange?: (event: any, val: any) => void;
    showBack?: boolean;
}

export interface RegisterPerkProps {
    messageID: string;
    disableNoWrap?: boolean;
    disableEmphasisColor?: boolean;
}
