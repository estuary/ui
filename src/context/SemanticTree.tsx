import type { JsonObject } from 'react-semantic-tree';
import type { BaseComponentProps } from 'src/types';

import { useEffect, useRef } from 'react';

import { useLocation } from 'react-router-dom';
import { Branch, consoleLogAdapter, SemanticConfig } from 'react-semantic-tree';

import { useUserStore } from 'src/context/User/useUserContextStore';
import { createSemanticEventBatcher } from 'src/services/semanticEventBatcher';
import { getAnalyticsEndpoint, isProduction } from 'src/utils/env-utils';

const eventBatcher = createSemanticEventBatcher(getAnalyticsEndpoint());

const reservedMetadataKeys = [
    'origin',
    'pathname',
    'user_id',
    'branches',
    'event_id',
    'timestamp',
    'metadata',
];

const adapter = (
    labels: readonly string[],
    metadata?: JsonObject,
    pathname = window.location.pathname
) => {
    // Search params and hashes can contain tokens; only send origin and pathname.
    const { origin } = window.location;
    const eventMetadata = {
        ...metadata,
        origin,
        pathname,
        user_id: useUserStore.getState().user?.id ?? null,
    };

    if (!isProduction) {
        const collisions = reservedMetadataKeys.filter((key) =>
            Object.prototype.hasOwnProperty.call(metadata ?? {}, key)
        );
        if (collisions.length) {
            console.warn(
                `Semantic metadata at "${labels.join(' > ')}" uses reserved event keys: ${collisions.join(', ')}`
            );
        }
        consoleLogAdapter(labels, eventMetadata);
    }
    eventBatcher.enqueue({
        ...eventMetadata,
        branches: labels,
        event_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
    });
};

const events = {
    click: true,
    mount: false,
    hover: true,
    focus: false,
    visible: true,
};

export function PageViewTracker() {
    const { pathname } = useLocation();
    const previousPathname = useRef<string>();

    useEffect(() => {
        // Ignore query/hash changes and StrictMode's repeated mount effects.
        if (previousPathname.current === pathname) return;
        previousPathname.current = pathname;
        adapter(['Estuary'], { eventType: 'page_view' }, pathname);
    }, [pathname]);

    return null;
}

export function SemanticTreeProvider({ children }: BaseComponentProps) {
    useEffect(() => {
        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') eventBatcher.flush();
        };
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', eventBatcher.flush);
        return () => {
            document.removeEventListener(
                'visibilitychange',
                onVisibilityChange
            );
            window.removeEventListener('pagehide', eventBatcher.flush);
            eventBatcher.flush();
        };
    }, []);

    return (
        <SemanticConfig adapter={adapter} events={events}>
            <Branch label="Estuary">{children}</Branch>
        </SemanticConfig>
    );
}
