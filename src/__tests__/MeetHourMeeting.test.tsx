/* eslint-disable */
import * as React from 'react';

jest.mock('../init', () => ({
    fetchExternalApi: jest.fn(() => new Promise(() => undefined))
}));

import { API_BASE_URL, DEFAULT_DOMAIN } from '../constants';
import { MeetHourMeeting } from '../index';
import { render } from '../test-helpers/render';

describe('MeetHourMeeting component', () => {
    it('should render the meeting container', async () => {
        const { container, unmount } = await render(<MeetHourMeeting
            apiBaseURL = { API_BASE_URL }
            apiKey = 'test-api-key'
            domain = { DEFAULT_DOMAIN }
            roomName = 'TestingMeetHourMeetingComponent' />);
        const div = container.querySelector('div');

        expect(div).toBeTruthy();
        expect(div!.id).toMatch(/^MeetHourMeeting-\d+$/);
        await unmount();
    });

    it('should show the spinner while the external API loads', async () => {
        const Spinner = () => <span className = 'spinner'>loading</span>;
        const { container, unmount } = await render(<MeetHourMeeting
            apiKey = 'test-api-key'
            roomName = 'TestingSpinner'
            spinner = { Spinner } />);

        expect(container.querySelector('.spinner')).toBeTruthy();
        await unmount();
    });
});
