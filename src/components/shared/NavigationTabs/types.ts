import type { TabsProps } from '@mui/material';
import type { ComponentType } from 'react';

export interface NavigationTabProps<T = any> {
    semanticLabel: string;
    label: string;
    path: string;
    Wrapper?: ComponentType<React.PropsWithChildren<T>>;
    wrapperProps?: T;
}

export interface NavigationTabsProps {
    tabs: NavigationTabProps[];
    getPath?: (path: string) => string;
    TabsProps?: Partial<TabsProps>;
}
