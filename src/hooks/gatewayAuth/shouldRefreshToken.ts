export const shouldRefreshToken = (message?: string | null) =>
    message &&
    (message.includes('Authentication failed') ||
        message.includes('Unauthenticated') ||
        message.includes('token is expired'));
