/* eslint-disable */
import { mount } from 'enzyme';
import * as React from 'react';
import { act } from 'react-dom/test-utils';

jest.mock('../init', () => ({
    fetchExternalApi: jest.fn()
}));

import { fetchExternalApi } from '../init';
import { MeetHourMeeting } from '../index';
import { buildInterfaceConfig } from '../utils';

describe('buildInterfaceConfig', () => {
    it('TC40 leaves the overrides alone without theme props', () => {
        const o = { A: 1 };

        expect(buildInterfaceConfig(o)).toBe(o);
        expect(buildInterfaceConfig(undefined)).toBeUndefined();
    });

    it('TC41 adds DEFAULT_THEME_MODE / DISABLE_THEME_MODE and applyMeetingSettings', () => {
        expect(buildInterfaceConfig({ A: 1 }, 'dark', true)).toEqual({
            A: 1, DEFAULT_THEME_MODE: 'dark', DISABLE_THEME_MODE: true, applyMeetingSettings: true });
        expect(buildInterfaceConfig({ applyMeetingSettings: false, DEFAULT_THEME_MODE: 'light' }, 'system'))
            .toEqual({ DEFAULT_THEME_MODE: 'system', applyMeetingSettings: false });
    });
});

describe('MeetHourMeeting with the external API', () => {
    it('TC42 passes theme, size, jwt and registers event handlers', async () => {
        const on = jest.fn();
        const ctor = jest.fn().mockImplementation(() => ({ on }));

        (fetchExternalApi as jest.Mock).mockResolvedValue(ctor);
        const joined = jest.fn();
        const left = jest.fn();
        const onApiReady = jest.fn();
        const participantJoined = jest.fn();

        let wrapper: any;

        await act(async () => {
            wrapper = mount(<MeetHourMeeting
                apiKey = 'key'
                disableThemeMode = { false }
                eventHandlers = {{ participantJoined }}
                height = { 600 }
                jwt = 'webinar-role-jwt'
                onApiReady = { onApiReady }
                onVideoConferenceJoined = { joined }
                onVideoConferenceLeft = { left }
                roomName = 'Room1'
                themeMode = 'dark'
                width = '100%' />);
        });

        expect(ctor).toHaveBeenCalledTimes(1);
        const [ domain, options ] = ctor.mock.calls[0];

        expect(domain).toBe('meethour.io');
        expect(options).toMatchObject({
            apiKey: 'key',
            height: 600,
            interfaceConfigOverwrite: { DEFAULT_THEME_MODE: 'dark', DISABLE_THEME_MODE: false,
                applyMeetingSettings: true },
            jwt: 'webinar-role-jwt',
            roomName: 'Room1',
            width: '100%'
        });
        expect(onApiReady).toHaveBeenCalled();
        const events = on.mock.calls.map(c => c[0]);

        expect(events).toEqual(expect.arrayContaining([ 'readyToClose', 'videoConferenceJoined',
            'videoConferenceLeft', 'participantJoined' ]));
        expect(on.mock.calls.find(c => c[0] === 'participantJoined')[1]).toBe(participantJoined);
        wrapper.unmount();
    });
});
