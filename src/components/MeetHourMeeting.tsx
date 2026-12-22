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
import { generateComponentId } from '../utils';

/**
 * Returns the MeetHourMeeting Component with access to a custom External API
 * to be used as-it-is in React projects.
 *
 * The meeting is created when the External API script has loaded and is disposed
 * (iframe removed, listeners dropped) when the component unmounts.
 *
 * When `domain`, `roomName`, `apiKey`, `jwt`, `pcode` or `release` change, the current
 * meeting is disposed and a new one is created with the new values. The other options
 * (`configOverwrite`, `interfaceConfigOverwrite`, `userInfo`, `devices`, `invitees`) are
 * read when the meeting is created: to apply new values for them, give the component a new
 * React `key` so it is mounted again.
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
    getParentNodeRef
}: IMeetHourMeetingProps): ReactElement => {
    const [ loading, setLoading ] = useState(true);
    const [ ExternalApi, setExternalApi ] = useState<MeetHourExternalAPI>();
    const apiRef = useRef<IMeetHourExternalApi>();
    const meetingRef = useRef<HTMLDivElement>(null);
    const componentId = useMemo(() => generateComponentId('MeetHourMeeting'), []);

    // Latest values of the props that are read only when a meeting is created, and of the
    // callbacks, so that changing them does not recreate the meeting.
    const latest = useRef({
        configOverwrite,
        interfaceConfigOverwrite,
        invitees,
        devices,
        userInfo,
        onApiReady,
        onReadyToClose,
        getIFrameRef,
        getParentNodeRef
    });

    latest.current = {
        configOverwrite,
        interfaceConfigOverwrite,
        invitees,
        devices,
        userInfo,
        onApiReady,
        onReadyToClose,
        getIFrameRef,
        getParentNodeRef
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
            interfaceConfigOverwrite: options.interfaceConfigOverwrite,
            jwt,
            apiKey,
            pcode,
            invitees: options.invitees,
            devices: options.devices,
            userInfo: options.userInfo,
            release,
            parentNode: meetingRef.current
        });

        apiRef.current = api;
        setLoading(false);

        api.on('readyToClose', () => {
            const { onReadyToClose: onClose } = latest.current;

            typeof onClose === 'function' && onClose();
        });

        typeof options.onApiReady === 'function' && options.onApiReady(api);

        if (typeof options.getParentNodeRef === 'function') {
            options.getParentNodeRef(meetingRef.current);
        }

        if (typeof options.getIFrameRef === 'function') {
            const iframe = api.getIFrame();

            iframe && options.getIFrameRef(iframe as HTMLIFrameElement);
        }

        return () => {
            apiRef.current = undefined;
            try {
                api.dispose();
            } catch (e) {
                console.error(e);
            }
        };
    }, [ ExternalApi, domain, roomName, apiKey, jwt, pcode, release ]);

    return (
        <React.Fragment>
            {Spinner && loading ? <Spinner /> : null}
            <div
                id={componentId}
                key={componentId}
                ref={meetingRef}
            />
        </React.Fragment>
    );
};

export default MeetHourMeeting;
