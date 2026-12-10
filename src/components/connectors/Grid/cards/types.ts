import type { ReactNode } from 'react';
import type { TileProps } from 'src/components/shared/types';

export interface CardProps {
    connectorId?: string;
    connectorTitle?: string;
    Detail: ReactNode;
    Logo: ReactNode;
    Title: ReactNode;
    clickHandler?: () => void;
    CTA?: ReactNode;
    docsUrl?: string;
    entityType?: string | null;
    externalLink?: TileProps['externalLink'];
    recommended?: boolean;
}

export interface ConnectorRequestCardProps {
    condensed?: boolean;
}

export interface LogoProps {
    imageSrc: string | null | undefined;
    maxHeight?: string | number;
    padding?: string | number;
    unknownConnectorIconConfig?: {
        width: string | number;
        fontSize: string | number;
    };
}

export interface MessageComponentProps {
    content: string;
    marginBottom?: string | number;
}
