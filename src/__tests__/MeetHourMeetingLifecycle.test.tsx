/* eslint-disable */
import * as React from 'react';

import { MeetHourMeeting } from '../index';
import { getAct, render } from '../test-helpers/render';

type FakeApi = {
    options: any;
    domain: string;
    dispose: jest.Mock;
    on: jest.Mock;
    getIFrame: () => HTMLIFrameElement;
};

const instances: FakeApi[] = [];

class FakeExternalApi {
    domain: string;
    options: any;
    dispose = jest.fn();
    on = jest.fn();
    iframe: HTMLIFrameElement;

    constructor(domain: string, options: any) {
        this.domain = domain;
        this.options = options;
        this.iframe = document.createElement('iframe');
        options.parentNode.appendChild(this.iframe);
        instances.push(this as unknown as FakeApi);
    }

    getIFrame() {
        return this.iframe;
    }
}

const flush = () => getAct()(() => new Promise<void>(resolve => setTimeout(resolve, 0)));

const baseProps = {
    apiKey: 'test-api-key',
    roomName: 'room-one'
};

describe('MeetHourMeeting lifecycle', () => {
    let unmount: (() => Promise<void>) | undefined;

    beforeAll(() => {
        (window as any).MeetHourExternalAPI = FakeExternalApi;
    });

    afterAll(() => {
        delete (window as any).MeetHourExternalAPI;
    });

    beforeEach(() => {
        instances.length = 0;
    });

    afterEach(async () => {
        unmount && await unmount();
        unmount = undefined;
    });

    it('creates the meeting once the External API is loaded', async () => {
        const onApiReady = jest.fn();

        ({ unmount } = await render(<MeetHourMeeting {...baseProps} onApiReady={onApiReady} />));
        await flush();

        expect(instances).toHaveLength(1);
        expect(instances[0].options.roomName).toBe('room-one');
        expect(onApiReady).toHaveBeenCalledWith(instances[0]);
    });

    it('disposes the External API on unmount', async () => {
        const view = await render(<MeetHourMeeting {...baseProps} />);

        await flush();
        const api = instances[0];

        await view.unmount();

        expect(api.dispose).toHaveBeenCalledTimes(1);
    });

    it('recreates the meeting when roomName changes', async () => {
        const view = await render(<MeetHourMeeting {...baseProps} />);

        unmount = view.unmount;
        await flush();
        const first = instances[0];

        await view.rerender(<MeetHourMeeting {...baseProps} roomName='room-two' />);

        expect(first.dispose).toHaveBeenCalledTimes(1);
        expect(instances).toHaveLength(2);
        expect(instances[1].options.roomName).toBe('room-two');
    });

    it('keeps the meeting when only options or callbacks change', async () => {
        const view = await render(
            <MeetHourMeeting {...baseProps} configOverwrite={{ a: 1 }} themeMode='dark' onReadyToClose={() => {}} />
        );

        unmount = view.unmount;
        await flush();

        await view.rerender(
            <MeetHourMeeting {...baseProps} configOverwrite={{ a: 2 }} themeMode='light' onReadyToClose={() => {}}
                onVideoConferenceJoined={() => {}} />
        );

        expect(instances).toHaveLength(1);
        expect(instances[0].dispose).not.toHaveBeenCalled();
    });

    it('calls the latest onReadyToClose and onVideoConferenceJoined callbacks', async () => {
        const first = jest.fn();
        const second = jest.fn();
        const joinedFirst = jest.fn();
        const joinedSecond = jest.fn();
        const view = await render(
            <MeetHourMeeting {...baseProps} onReadyToClose={first} onVideoConferenceJoined={joinedFirst} />
        );

        unmount = view.unmount;
        await flush();
        await view.rerender(
            <MeetHourMeeting {...baseProps} onReadyToClose={second} onVideoConferenceJoined={joinedSecond} />
        );

        const [ event, handler ] = instances[0].on.mock.calls[0];

        expect(event).toBe('readyToClose');
        handler();
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledTimes(1);

        const joined = instances[0].on.mock.calls.find(c => c[0] === 'videoConferenceJoined')[1];

        joined({ roomName: 'room-one' });
        expect(joinedFirst).not.toHaveBeenCalled();
        expect(joinedSecond).toHaveBeenCalledWith({ roomName: 'room-one' });
    });

    it('passes the iframe to getIFrameRef and the wrapper div to getParentNodeRef', async () => {
        const getIFrameRef = jest.fn();
        const getParentNodeRef = jest.fn();

        ({ unmount } = await render(
            <MeetHourMeeting {...baseProps} getIFrameRef={getIFrameRef} getParentNodeRef={getParentNodeRef} />
        ));
        await flush();

        expect(getIFrameRef).toHaveBeenCalledTimes(1);
        expect(getIFrameRef.mock.calls[0][0].tagName).toBe('IFRAME');
        expect(getParentNodeRef).toHaveBeenCalledTimes(1);
        expect(getParentNodeRef.mock.calls[0][0].tagName).toBe('DIV');
    });
});
