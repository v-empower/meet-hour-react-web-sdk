import React, {
    ReactElement,
    useEffect,
    useMemo,
    useRef,
    useState
} from 'react';

import { DEFAULT_DOMAIN } from '../constants';
import { fetchExternalApi } from '../init';
import { IMeetHourExternalApi, IMeetHourMeetingProps, MeetHourExternalAPI } from '../types';
import { buildInterfaceConfig, generateComponentId } from '../utils';

/**
 * Returns the MeetHourMeeting Component with access to a custom External API
 * to be used as-it-is in React projects.
 *
 * The meeting is created when the External API script has loaded and is disposed
 * (iframe removed, listeners dropped) when the component unmounts.
 *
 * When `domain`, `roomName`, `apiKey`, `jwt`, `pcode` or `release` change, the current
 * meeting is disposed and a new one is created with the new values. The other options
 * (`configOverwrite`, `interfaceConfigOverwrite`, `themeMode`, `disableThemeMode`, `userInfo`,
 * `devices`, `invitees`, `width`, `height`, `e2eeKey`, `credentialless`, `eventHandlers`) are
 * read when the meeting is created: to apply new values for them, give the component a new
 * React `key` so it is mounted again. Changing `onReadyToClose`, `onVideoConferenceJoined` or
 * `onVideoConferenceLeft` does not recreate the meeting; the latest callback is called.
 *
 * @param {IMeetHourMeetingProps} props the component's props
 * @returns {ReactElement} the `MeetHourMeeting` Component
 * @example
  ```js
    <MeetHourMeeting
        domain='meethour.io'
        roomName='TestRoom'
        apiKey='' // From the Developers page of the Meet Hour portal.
    />
  ```
 */
const MeetHourMeeting = ({
    domain = DEFAULT_DOMAIN,
    apiBaseURL,
    apiKey,
    roomName,
    configOverwrite,
    interfaceConfigOverwrite,
    jwt,
    pcode,
    invitees,
    devices,
    userInfo,
    release,
    spinner: Spinner,
    onApiReady,
    onReadyToClose,
    getIFrameRef,
    getParentNodeRef,
    width,
    height,
    e2eeKey,
    credentialless,
    themeMode,
    disableThemeMode,
    eventHandlers,
    onVideoConferenceJoined,
    onVideoConferenceLeft
}: IMeetHourMeetingProps): ReactElement => {
    const [ loading, setLoading ] = useState(true);
    const [ ExternalApi, setExternalApi ] = useState<MeetHourExternalAPI>();
    const apiRef = useRef<IMeetHourExternalApi | undefined>(undefined);
    const meetingRef = useRef<HTMLDivElement>(null);
    const componentId = useMemo(() => generateComponentId('MeetHourMeeting'), []);

    // Latest values of the props that are read only when a meeting is created, and of the
    // callbacks, so that changing them does not recreate the meeting.
    const latest = useRef({
        configOverwrite,
        credentialless,
        devices,
        disableThemeMode,
        e2eeKey,
        eventHandlers,
        getIFrameRef,
        getParentNodeRef,
        height,
        interfaceConfigOverwrite,
        invitees,
        onApiReady,
        onReadyToClose,
        onVideoConferenceJoined,
        onVideoConferenceLeft,
        themeMode,
        userInfo,
        width
    });

    latest.current = {
        configOverwrite,
        credentialless,
        devices,
        disableThemeMode,
        e2eeKey,
        eventHandlers,
        getIFrameRef,
        getParentNodeRef,
        height,
        interfaceConfigOverwrite,
        invitees,
        onApiReady,
        onReadyToClose,
        onVideoConferenceJoined,
        onVideoConferenceLeft,
        themeMode,
        userInfo,
        width
    };

    useEffect(() => {
        let active = true;

        fetchExternalApi(apiBaseURL, apiKey, release)
            .then((api: MeetHourExternalAPI) => {
                active && setExternalApi(() => api);
            })
            .catch((e: Error) => console.error(e.message));

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!ExternalApi || !meetingRef.current) {
            return;
        }

        const options = latest.current;
        const api = new ExternalApi(domain, {
            roomName,
            configOverwrite: options.configOverwrite,
            interfaceConfigOverwrite: buildInterfaceConfig(
                options.interfaceConfigOverwrite,
                options.themeMode,
                options.disableThemeMode
            ),
            jwt,
            apiKey,
            pcode,
            invitees: options.invitees,
            devices: options.devices,
            userInfo: options.userInfo,
            release,
            width: options.width,
            height: options.height,
            e2eeKey: options.e2eeKey,
            credentialless: options.credentialless,
            parentNode: meetingRef.current
        });

        apiRef.current = api;
        setLoading(false);

        api.on('readyToClose', () => {
            const { onReadyToClose: onClose } = latest.current;

            typeof onClose === 'function' && onClose();
        });

        typeof options.onVideoConferenceJoined === 'function'
            && api.on('videoConferenceJoined', (event: any) => {
                const { onVideoConferenceJoined: onJoined } = latest.current;

                typeof onJoined === 'function' && onJoined(event);
            });

        typeof options.onVideoConferenceLeft === 'function'
            && api.on('videoConferenceLeft', (event: any) => {
                const { onVideoConferenceLeft: onLeft } = latest.current;

                typeof onLeft === 'function' && onLeft(event);
            });

        if (options.eventHandlers) {
            Object.entries(options.eventHandlers).forEach(([ name, handler ]) => {
                typeof handler === 'function' && api.on(name, handler);
            });
        }

        typeof options.onApiReady === 'function' && options.onApiReady(api);

        if (typeof options.getParentNodeRef === 'function') {
            options.getParentNodeRef(meetingRef.current);
        }

        if (typeof options.getIFrameRef === 'function' && typeof api.getIFrame === 'function') {
            const iframe = api.getIFrame();

            iframe && options.getIFrameRef(iframe);
        }

        return () => {
            apiRef.current = undefined;
            try {
                typeof api.dispose === 'function' && api.dispose();
            } catch (e) {
                console.error(e);
            }
        };
    }, [ ExternalApi, domain, roomName, apiKey, jwt, pcode, release ]);

    return (
        <React.Fragment>
            {Spinner && loading ? <Spinner /> : null}
            <div
                id = { componentId }
                key = { componentId }
                ref = { meetingRef }/>
        </React.Fragment>
    );
};

export default MeetHourMeeting;
