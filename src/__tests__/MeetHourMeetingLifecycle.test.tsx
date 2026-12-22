/* eslint-disable */

import { mount, ReactWrapper } from 'enzyme';
import * as React from 'react';
import { act } from 'react-dom/test-utils';

import { MeetHourMeeting } from '../index';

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

const flush = () => act(() => new Promise<void>(resolve => setTimeout(resolve, 0)));

const baseProps = {
    apiKey: 'test-api-key',
    roomName: 'room-one'
};

describe('MeetHourMeeting lifecycle', () => {
    let wrapper: ReactWrapper;

    beforeAll(() => {
        (window as any).MeetHourExternalAPI = FakeExternalApi;
    });

    beforeEach(() => {
        instances.length = 0;
    });

    afterEach(() => {
        wrapper && wrapper.length && wrapper.unmount();
    });

    it('creates the meeting once the External API is loaded', async () => {
        const onApiReady = jest.fn();

        wrapper = mount(<MeetHourMeeting {...baseProps} onApiReady={onApiReady} />);
        await flush();

        expect(instances).toHaveLength(1);
        expect(instances[0].options.roomName).toBe('room-one');
        expect(onApiReady).toHaveBeenCalledWith(instances[0]);
    });

    it('disposes the External API on unmount', async () => {
        wrapper = mount(<MeetHourMeeting {...baseProps} />);
        await flush();
        const api = instances[0];

        wrapper.unmount();

        expect(api.dispose).toHaveBeenCalledTimes(1);
    });

    it('recreates the meeting when roomName changes', async () => {
        wrapper = mount(<MeetHourMeeting {...baseProps} />);
        await flush();
        const first = instances[0];

        await act(async () => {
            wrapper.setProps({ roomName: 'room-two' });
        });

        expect(first.dispose).toHaveBeenCalledTimes(1);
        expect(instances).toHaveLength(2);
        expect(instances[1].options.roomName).toBe('room-two');
    });

    it('keeps the meeting when only options or callbacks change', async () => {
        wrapper = mount(<MeetHourMeeting {...baseProps} configOverwrite={{ a: 1 }} onReadyToClose={() => {}} />);
        await flush();

        await act(async () => {
            wrapper.setProps({ configOverwrite: { a: 2 }, onReadyToClose: () => {} });
        });

        expect(instances).toHaveLength(1);
        expect(instances[0].dispose).not.toHaveBeenCalled();
    });

    it('calls the latest onReadyToClose callback', async () => {
        const first = jest.fn();
        const second = jest.fn();

        wrapper = mount(<MeetHourMeeting {...baseProps} onReadyToClose={first} />);
        await flush();
        await act(async () => {
            wrapper.setProps({ onReadyToClose: second });
        });

        const [ event, handler ] = instances[0].on.mock.calls[0];

        expect(event).toBe('readyToClose');
        handler();
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('passes the iframe to getIFrameRef and the wrapper div to getParentNodeRef', async () => {
        const getIFrameRef = jest.fn();
        const getParentNodeRef = jest.fn();

        wrapper = mount(
            <MeetHourMeeting {...baseProps} getIFrameRef={getIFrameRef} getParentNodeRef={getParentNodeRef} />
        );
        await flush();

        expect(getIFrameRef).toHaveBeenCalledTimes(1);
        expect(getIFrameRef.mock.calls[0][0].tagName).toBe('IFRAME');
        expect(getParentNodeRef).toHaveBeenCalledTimes(1);
        expect(getParentNodeRef.mock.calls[0][0].tagName).toBe('DIV');
    });
});
