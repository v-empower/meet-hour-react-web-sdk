/**
 * @jest-environment node
 */
import { readFileSync } from 'fs';
import { join } from 'path';

import { MeetHourClient } from '../services/apiServices';
import { ENDPOINTS } from '../services/endpoints';

interface SpecEndpoint {
    auth: boolean;
    http: string;
    module: string;
    name: string;
    optional: string[];
    path: string;
    required: string[];
    versioned: boolean;
}

const spec: { endpoints: SpecEndpoint[]; } = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'spec', 'endpoints.json'), 'utf8'));

describe('coverage of spec/endpoints.json', () => {
    const client = new MeetHourClient() as any;

    it('lists 111 endpoints', () => {
        expect(spec.endpoints.length).toBe(111);
        expect(Object.keys(ENDPOINTS).length).toBe(spec.endpoints.length);
    });

    it.each(spec.endpoints.map(e => [ e.name, e ]))('%s has a flat and a grouped method', (_name, e) => {
        const ep = e as SpecEndpoint;

        expect(typeof client[ep.name]).toBe('function');
        expect(client[ep.module]).toBeDefined();
        expect(typeof client[ep.module][ep.name]).toBe('function');
    });

    it.each(spec.endpoints.map(e => [ e.name, e ]))('%s matches the spec', (_name, e) => {
        const ep = e as SpecEndpoint;
        const def = (ENDPOINTS as any)[ep.name];

        expect(def).toEqual({
            auth: ep.auth,
            http: ep.http,
            module: ep.module,
            optional: ep.optional,
            path: ep.path,
            required: ep.required,
            versioned: ep.versioned
        });
    });
});
