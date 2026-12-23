import React from 'react';

import IMeetHourExternalApi from './IMeetHourExternalApi';
import { MeetHourEventHandlers } from './MeetHourEvents';
import { ThemeMode } from './requests';

/**
 * The the base props for React {@code Components} that load the Meet Hour IFrame.
 */
export default interface IMeetingProps {

    /**
     * The host the External API script is loaded from. Defaults to `api.meethour.io`.
     */
    apiBaseURL?: string;

    /**
     * API Key to load the External API for Join Meeting.
     */
    apiKey: string;

    /**
     * The JS object with overrides for options defined in the config.js file
     * https://docs.v-empower.com/docs/MeetHour-API/b7e3d0ab3906f-generate-jwt.
     */
    configOverwrite?: object;

    /**
     * Set the iframe as credentialless (no cookies / storage shared with the embedding page).
     */
    credentialless?: boolean;

    /**
     * Information map about the devices used in a call.
     */
    devices?: {

        /**
         * The label of the device used for audio input.
         */
        audioInput: string;

        /**
         * The label of the device  used for audio output.
         */
        audioOutput: string;

        /**
         * The label of the device used for video input.
         */
        videoInput: string;
    };

    /**
     * Turns the participant's light / dark switch off (the meeting stays in `themeMode`, or light).
     * Sent as interface config `DISABLE_THEME_MODE`.
     */
    disableThemeMode?: boolean;

    /**
     * End-to-end encryption key (experimental).
     */
    e2eeKey?: string;

    /**
     * Handlers for any external API event, e.g. `{ videoConferenceJoined: e => ..., participantLeft: e => ... }`.
     * Registered when the meeting is created; give the component a new `key` to change them.
     */
    eventHandlers?: MeetHourEventHandlers;

    /**
     * Called with the meeting's iframe element once it is created (e.g. to style it).
     * Before 2.1.0 this received the wrapper div; use `getParentNodeRef` for that.
     */
    getIFrameRef?: (iframe: HTMLIFrameElement) => void;

    /**
     * Called with the wrapper div that holds the meeting's iframe once it is created.
     */
    getParentNodeRef?: (parentNode: HTMLDivElement) => void;

    /**
     * Height of the iframe (number = px, or a CSS size such as '100%'). Default '100%'.
     */
    height?: string | number;

    /**
     * The JS object with overrides for options defined in the interface_config.js file
     * https://docs.v-empower.com/docs/MeetHour-API/b7e3d0ab3906f-generate-jwt.
     */
    interfaceConfigOverwrite?: object;

    /**
     * Object arrays that contain information about participants invited to a call.
     */
    invitees?: [];

    /**
     * Join token. Use the `jwt` from `generateJwt` to join as the meeting's moderator, or the
     * `jwt` from `webinarToken({ room, role })` to join a webinar as moderator, panelist,
     * presenter, participant or visitor (the role is inside the token). Mint it on your backend.
     */
    jwt?: string;

    /**
     * The external API reference for events and commands.
     */
    onApiReady?: (api: IMeetHourExternalApi) => void;

    /**
     * The callback for when the meeting is ready to be closed.
     */
    onReadyToClose?: () => void;

    /**
     * Called when the local participant has joined (`videoConferenceJoined`).
     */
    onVideoConferenceJoined?: (payload: any) => void;

    /**
     * Called when the local participant has left (`videoConferenceLeft`).
     */
    onVideoConferenceLeft?: (payload: any) => void;

    /**
     * Encrypted password to pass dynamically to the conference.
     */
    pcode?: string;

    /**
     * The Meet Hour External API release to load from `apiBaseURL`.
     * Expects the following format: `v2.4.6`. Defaults to the SDK's tested release.
     */
    release?: string;

    /**
     * The name of the room to join.
     */
    roomName: string;

    /**
     * The custom spinner to be displayed while the iframe is loading.
     */
    spinner?: React.ElementType;

    /**
     * Default colour scheme of the conference: 'light', 'dark' or 'system'. Sent as interface
     * config `DEFAULT_THEME_MODE` (with `applyMeetingSettings: true`, which the conference needs
     * to honour it). The participant can still switch unless `disableThemeMode` is set.
     */
    themeMode?: ThemeMode;

    /**
     * The JS object that contains information about the participant starting the meeting.
     */
    userInfo?: {

        /**
         * The participant display name.
         */
        displayName: string;

        /**
         * The participant email address.
         */
        email: string;
    };

    /**
     * Width of the iframe (number = px, or a CSS size such as '100%'). Default '100%'.
     */
    width?: string | number;
}
