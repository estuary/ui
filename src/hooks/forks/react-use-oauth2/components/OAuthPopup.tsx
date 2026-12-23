// Heavily edited version of https://github.com/tasoskakour/react-use-oauth2

import { useEffect, useState } from 'react';

import FullPageSpinner from 'src/components/fullPage/Spinner';
import OauthWindowOpenerMissing from 'src/components/shared/ErrorDialog/OauthWindowOpenerMissing';
import {
    OAUTH_RESPONSE,
    OAUTH_STATE_KEY,
} from 'src/hooks/forks/react-use-oauth2/components/constants';
import { getLoginHop } from 'src/hooks/forks/react-use-oauth2/components/login-hop';
import { logRocketEvent } from 'src/services/shared';
import { CustomEvents } from 'src/services/types';
import { base64RemovePadding } from 'src/utils/misc-utils';

const checkState = (receivedState: string) => {
    const state = sessionStorage.getItem(OAUTH_STATE_KEY);
    return base64RemovePadding(state) === base64RemovePadding(receivedState);
};

const queryToObject = (query: string) => {
    const parameters = new URLSearchParams(query);
    return Object.fromEntries(parameters.entries());
};

const LOGIN_HOP_ERRORS = {
    callback_not_allowed:
        'OAuth error: The sign-in was sent to an address that is not allowed.',
    provider_state_missing:
        'OAuth error: The sign-in request was incomplete. Please try again.',
    saved_state_missing: 'OAuth error: State mismatch.',
};

type Props = {
    Component?: React.ReactElement;
};

const sendMessage = (body: any) => {
    // The opener is the dashboard itself, so address the message to our own
    // origin rather than relying on postMessage's default target.
    window.opener.postMessage(
        {
            ...body,
            type: OAUTH_RESPONSE,
        },
        window.location.origin
    );
};

const OAuthPopup = (props: Props) => {
    const [showError, setShowError] = useState(false);
    const { Component = <FullPageSpinner delay={0} /> } = props;

    // On mount
    useEffect(() => {
        const payload = {
            ...queryToObject(window.location.search),
            ...queryToObject(window.location.hash.split('#')[1]),
        };
        const { error, state } = payload;

        if (!window.opener) {
            logRocketEvent(CustomEvents.OAUTH_WINDOW_OPENER, {
                missing: true,
            });

            setShowError(true);
            return;
        }

        // A provider's login hop arrives without our state. If the callback is
        //  allowed, send the popup on; otherwise report it as refused.
        const hop =
            !state && !error
                ? getLoginHop(
                      payload,
                      sessionStorage.getItem(OAUTH_STATE_KEY),
                      window.location.origin
                  )
                : null;

        if (hop && 'redirect' in hop) {
            logRocketEvent('OAuthLoginHop', {
                host: hop.host,
            });
            window.location.replace(hop.redirect);
            return;
        }

        if (hop) {
            logRocketEvent('OAuthLoginHop', {
                host: hop.host,
                refused: hop.refused,
            });
            sendMessage({
                error: LOGIN_HOP_ERRORS[hop.refused],
            });
            return;
        }

        if (error) {
            sendMessage({
                error,
            });
        } else if (state && checkState(state)) {
            sendMessage({
                payload,
            });
        } else {
            sendMessage({
                error: 'OAuth error: State mismatch.',
            });
        }
    }, []);

    if (showError) {
        return <OauthWindowOpenerMissing />;
    }

    return Component;
};

export default OAuthPopup;
