/**
 * @jest-environment node
 */
import { createHmac } from 'crypto';

import { parseEvent, verifySignature } from '../server';

const secret = 'whsec_test_only';
const body = JSON.stringify({
    data: { meeting_id: 'abc', name: 'Jane' },
    event_id: 'evt_123',
    event_type: 'join_meeting',
    timestamp: '2026-12-22 10:00:00'
});
const sign = (raw: string | Buffer, key = secret) => createHmac('sha256', key).update(raw)
    .digest('hex');

describe('verifySignature', () => {
    it('TC30 accepts the HMAC-SHA256 hex of the raw body', () => {
        expect(verifySignature(body, sign(body), secret)).toBe(true);
        expect(verifySignature(Buffer.from(body), sign(body), secret)).toBe(true);
        expect(verifySignature(body, sign(body).toUpperCase(), secret)).toBe(true);
        expect(verifySignature(body, `sha256=${sign(body)}`, secret)).toBe(true);
        expect(verifySignature(body, [ sign(body) ], secret)).toBe(true);
    });

    it('TC31 rejects a tampered body, wrong secret, bad or missing header', () => {
        expect(verifySignature(`${body} `, sign(body), secret)).toBe(false);
        expect(verifySignature(body, sign(body, 'other'), secret)).toBe(false);
        expect(verifySignature(body, 'zz-not-hex', secret)).toBe(false);
        expect(verifySignature(body, sign(body).slice(0, 10), secret)).toBe(false);
        expect(verifySignature(body, undefined, secret)).toBe(false);
        expect(verifySignature(body, sign(body), '')).toBe(false);
    });

    it('TC32 matches the dashboard signing of json_encode($payload)', () => {
        // PHP json_encode escapes "/" as "\/"; the signature is over the bytes as sent.
        const php = '{"event_type":"save_meeting_recording","event_id":"evt_1","timestamp":"t",'
            + '"data":{"url":"https:\\/\\/x.test\\/r.mp4"}}';

        expect(verifySignature(php, sign(php), secret)).toBe(true);
        expect(parseEvent(php).data.url).toBe('https://x.test/r.mp4');
    });
});

describe('parseEvent', () => {
    it('TC33 returns event_type, event_id, timestamp and data', () => {
        expect(parseEvent(body)).toEqual({
            data: { meeting_id: 'abc', name: 'Jane' },
            event_id: 'evt_123',
            event_type: 'join_meeting',
            timestamp: '2026-12-22 10:00:00'
        });
        expect(parseEvent(Buffer.from(body)).event_type).toBe('join_meeting');
        expect(parseEvent(JSON.parse(body)).event_id).toBe('evt_123');
    });

    it('TC34 throws on invalid JSON or a body without event_type', () => {
        expect(() => parseEvent('not json')).toThrow('not valid JSON');
        expect(() => parseEvent('{"a":1}')).toThrow('no event_type');
    });
});
