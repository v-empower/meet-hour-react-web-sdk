import React, {
    ReactElement,
    useCallback,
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
 * to be used as-it-is in React projects
 *
 * @param {IMeetHourMeetingProps} props the component's props
 * @returns {ReactElement} the `MeetHourMeeting` Component
 * @example
  ```js
    <MeetHourMeeting
        domain='meethour.io'
        roomName: 'TestRoom'
        apiKey: '' // This you will get in Developers Page.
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
    const [ apiLoaded, setApiLoaded ] = useState(false);
    const externalApi = useRef<MeetHourExternalAPI | undefined>(undefined);
    const apiRef = useRef<IMeetHourExternalApi | undefined>(undefined);
    const meetingRef = useRef<HTMLDivElement>(null);
    const componentId = useMemo(() =>
        generateComponentId('MeetHourMeeting')
    , [ generateComponentId ]);

    useEffect(() => {
        fetchExternalApi(apiBaseURL, apiKey, release)
            .then((api: MeetHourExternalAPI) => {
                externalApi.current = api;
                setApiLoaded(true);
            })
            .catch((e: Error) => console.error(e.message));
    }, []);

    // eslint-disable-next-line @typescript-eslint/no-shadow
    const loadIFrame = useCallback((MeetHourExternalAPI: MeetHourExternalAPI) => {
        apiRef.current = new MeetHourExternalAPI(domain, {
            roomName,
            configOverwrite,
            interfaceConfigOverwrite: buildInterfaceConfig(interfaceConfigOverwrite, themeMode, disableThemeMode),
            jwt,
            apiKey,
            pcode,
            invitees,
            devices,
            userInfo,
            release,
            width,
            height,
            e2eeKey,
            credentialless,
            parentNode: meetingRef.current
        });
        setLoading(false);
        if (apiRef.current) {
            typeof onApiReady === 'function' && onApiReady(apiRef.current);
            apiRef.current.on('readyToClose', () => {
                typeof onReadyToClose === 'function' && onReadyToClose();
            });
            typeof onVideoConferenceJoined === 'function'
                && apiRef.current.on('videoConferenceJoined', onVideoConferenceJoined);
            typeof onVideoConferenceLeft === 'function'
                && apiRef.current.on('videoConferenceLeft', onVideoConferenceLeft);
            if (eventHandlers) {
                Object.entries(eventHandlers).forEach(([ name, handler ]) => {
                    typeof handler === 'function' && apiRef.current?.on(name, handler);
                });
            }
            if (meetingRef.current && typeof getIFrameRef === 'function') {
                getIFrameRef(meetingRef.current);
            }
        }
    }, [
        apiRef,
        meetingRef,
        onApiReady,
        onReadyToClose,
        getIFrameRef,
        domain,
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
        width,
        height,
        e2eeKey,
        credentialless,
        themeMode,
        disableThemeMode,
        eventHandlers,
        onVideoConferenceJoined,
        onVideoConferenceLeft
    ]);

    useEffect(() => {
        if (apiLoaded && !apiRef.current) {
            if (externalApi.current) {
                loadIFrame(externalApi.current);
            }
        }
    }, [ apiLoaded, loadIFrame ]);

    const renderLoadingSpinner = useCallback(() => {
        if (!Spinner) {
            return null;
        }
        if (!loading || apiRef.current) {
            return null;
        }


        // @ts-ignore
        return <Spinner />;
    }, [ Spinner, apiRef.current ]);

    return (
        <React.Fragment>
            {renderLoadingSpinner()}
            <div
                id = { componentId }
                key = { componentId }
                ref = { meetingRef }/>
        </React.Fragment>
    );
};

export default MeetHourMeeting;
