/* eslint-disable camelcase */
// Webhook helpers for Node backends. Uses Node's `crypto`, so it is only exported from
// `meet-hour-react-web-sdk/server`, never from the browser entry.
import { createHmac, timingSafeEqual } from 'crypto';

/** Webhook event types MeetHour sends. */
export type MeetHourWebhookEventType = 'join_meeting' | 'exit_meeting' | 'save_meeting_recording';

/** A decoded webhook delivery. */
export interface MeetHourWebhookEvent<T = Record<string, any>> {
    data: T;
    event_id: string;
    event_type: MeetHourWebhookEventType | string;
    timestamp: string;
}

type RawBody = string | Buffer | Uint8Array;

const toBuffer = (raw: RawBody): Buffer => {
    if (typeof raw === 'string') {
        return Buffer.from(raw, 'utf8');
    }

    return Buffer.from(raw);
};

/**
 * Checks the `X-Signature` header of a webhook delivery: HMAC-SHA256 (hex) of the raw request
 * body with your webhook signing secret, compared in constant time.
 *
 * Pass the body exactly as received (e.g. `express.raw({ type: 'application/json' })`), not a
 * re-serialised object.
 *
 * @param {string|Buffer} rawBody - The raw request body.
 * @param {string} signature - The `X-Signature` header value (an optional `sha256=` prefix is ignored).
 * @param {string} secret - Your webhook signing secret.
 * @returns {boolean} True when the signature matches.
 */
export function verifySignature(
        rawBody: RawBody,
        signature: string | string[] | undefined,
        secret: string
): boolean {
    const header = Array.isArray(signature) ? signature[0] : signature;

    if (!header || !secret || rawBody === undefined || rawBody === null) {
        return false;
    }

    const given = header.trim().replace(/^sha256=/i, '')
        .toLowerCase();

    if (!/^[0-9a-f]+$/.test(given)) {
        return false;
    }

    const expected = createHmac('sha256', secret).update(toBuffer(rawBody))
        .digest();
    const actual = Buffer.from(given, 'hex');

    return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Decodes a webhook body into `{ event_type, event_id, timestamp, data }`.
 *
 * @param {string|Buffer|Object} rawBody - The raw request body (or an already parsed object).
 * @returns {MeetHourWebhookEvent}
 */
export function parseEvent<T = Record<string, any>>(
        rawBody: RawBody | Record<string, unknown>
): MeetHourWebhookEvent<T> {
    let parsed: unknown = rawBody;

    if (typeof rawBody === 'string' || rawBody instanceof Uint8Array) {
        try {
            parsed = JSON.parse(toBuffer(rawBody).toString('utf8'));
        } catch (e) {
            throw new Error('MeetHour webhook: body is not valid JSON');
        }
    }

    const obj: Record<string, any> = parsed && typeof parsed === 'object' ? parsed as Record<string, any> : {};

    if (typeof obj.event_type !== 'string') {
        throw new Error('MeetHour webhook: body has no event_type');
    }

    return {
        data: (obj.data ?? {}) as T,
        event_id: String(obj.event_id ?? ''),
        event_type: obj.event_type,
        timestamp: String(obj.timestamp ?? '')
    };
}
