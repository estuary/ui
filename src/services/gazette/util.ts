import type * as broker from 'src/services/gazette/gen/broker';

import { Result } from 'src/services/gazette/result';

export type JsonObject = Record<string, unknown>;

export async function doFetch(
    url: string,
    authToken: string,
    body: unknown
): Promise<Result<Response, Response>> {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
            },
            body: JSON.stringify(body),
        });

        if (response.ok) {
            return Result.Ok(response);
        } else {
            return Result.Err(response);
        }
    } catch (response) {
        // TODO: a rejected `fetch` (DNS, TLS, CSP, abort) throws a `TypeError`,
        //  not a `Response`, so callers that call `.json()` on this error
        //  fail with `e.json is not a function`. The cast preserves the
        //  behavior this client had before it moved into the UI.
        return Result.Err(response as Response);
    }
}

/// Transforms Unary and Stream errors into a similar structure.
export class ResponseError {
    readonly body: broker.RuntimeError | broker.RuntimeStreamError;
    readonly response: Response;
    readonly status: string;

    private constructor(
        body: broker.RuntimeError | broker.RuntimeStreamError,
        response: Response,
        status: string
    ) {
        this.body = body;
        this.response = response;
        this.status = status;
    }

    static async fromResponse(response: Response): Promise<ResponseError> {
        const body = await response.json();
        const status = body.code;

        return new ResponseError(body, response, status);
    }

    static async fromStreamResponse(
        response: Response
    ): Promise<ResponseError> {
        const body = await response.json();
        const status = body.error.httpStatus;

        return new ResponseError(body.error, response, status);
    }

    static fromStreamError(
        error: broker.RuntimeStreamError,
        response: Response
    ): ResponseError {
        return new ResponseError(error, response, error.httpStatus!);
    }
}

export type sortFn<T> = (a: T, b: T) => number;

export function sortBy<T, K extends keyof T>(...fields: Array<K>): sortFn<T> {
    return (a, b) => {
        for (let i = 0; i < fields.length; i++) {
            const field = fields[i];
            if (a[field] > b[field]) {
                return 1;
            } else if (a[field] < b[field]) {
                return -1;
            } else {
                // a and b have the same field values. Try the next field.
            }
        }

        // a and b are equal across all fields
        return 0;
    };
}
