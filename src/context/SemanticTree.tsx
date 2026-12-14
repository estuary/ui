import type { JsonObject } from 'react-semantic-tree';
import type { BaseComponentProps } from 'src/types';

import { useEffect, useRef } from 'react';

import { decodeJwt } from 'jose';
import { useLocation } from 'react-router-dom';
import { Branch, consoleLogAdapter, SemanticConfig } from 'react-semantic-tree';

import { useUserStore } from 'src/context/User/useUserContextStore';
import { createAnalyticsClient } from 'src/services/analyticsClient';
import {
    captureAnonymousId,
    clearAnonymousId,
    getAnonymousId,
} from 'src/services/anonymousId';
import { getAnalyticsEndpoint, isProduction } from 'src/utils/env-utils';

const analyticsClient = createAnalyticsClient(getAnalyticsEndpoint());

// Read the marketing handoff at module load, before routing or auth redirects
// can replace the URL.
captureAnonymousId();

function getSessionData() {
    const session = useUserStore.getState().session;
    const empty = { session_id: null, user_id: null, email: null };
    if (!session) return empty;
    try {
        const { session_id } = decodeJwt(session.access_token);
        return {
            session_id: typeof session_id === 'string' ? session_id : null,
            user_id: session.user.id,
            email: session.user.email ?? null,
        };
    } catch {
        return empty;
    }
}

const reservedMetadataKeys = [
    'origin',
    'pathname',
    'user_id',
    'session_id',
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
    const { user_id, session_id } = getSessionData();
    const eventMetadata = {
        ...metadata,
        origin,
        pathname,
        user_id,
        session_id,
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
    analyticsClient.enqueue({
        ...eventMetadata,
        branches: labels,
        event_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
    });
};

const events = {
    click: true,
    mount: false,
    hover: false,
    focus: false,
    visible: false,
};

export function PageViewTracker() {
    const { pathname } = useLocation();
    const previousPathname = useRef<string>();

    useEffect(() => {
        // Ignore query/hash changes and StrictMode's repeated mount effects.
        if (previousPathname.current === pathname) return;
        previousPathname.current = pathname;
        adapter(['Estuary'], { eventType: '$pageview' }, pathname);
    }, [pathname]);

    return null;
}

export function SemanticTreeProvider({ children }: BaseComponentProps) {
    const userId = useUserStore((state) => state.user?.id ?? null);
    const email = useUserStore((state) => state.user?.email ?? null);
    const identitySent = useRef(false);

    useEffect(() => {
        const anonymousId = getAnonymousId();
        const sessionData = getSessionData();
        if (
            identitySent.current ||
            !sessionData.user_id ||
            (!anonymousId && !sessionData.email)
        ) {
            return;
        }
        identitySent.current = true;

        // Identify once per app load, waiting for authentication if needed.
        const event = {
            event_type: 'identify',
            ...sessionData,
            anon_id: anonymousId,
            origin: window.location.origin,
            pathname: window.location.pathname,
            event_id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
        };
        if (!isProduction) {
            console.debug('Analytics identify', event);
            // Console-only development counts as a successful send.
            if (!getAnalyticsEndpoint()) {
                clearAnonymousId();
                return;
            }
        }

        void analyticsClient
            .send(event)
            .then((sent) => {
                if (sent && anonymousId && getAnonymousId() === anonymousId) {
                    clearAnonymousId();
                }
            })
            .catch((error) => {
                console.warn(
                    'Could not send analytics identification event',
                    error
                );
            });
    }, [userId, email]);

    return (
        <SemanticConfig adapter={adapter} events={events}>
            <Branch label="Estuary">{children}</Branch>
        </SemanticConfig>
    );
}
