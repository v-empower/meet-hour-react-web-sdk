// Event and command names of the MeetHour conference external API (external_api.js).

/** Events the external API emits; listen with `api.on(name, handler)` or the `eventHandlers` prop. */
export type MeetHourEventName =
    | 'audioAvailabilityChanged'
    | 'audioMuteStatusChanged'
    | 'audioOrVideoSharingToggled'
    | 'avatarChanged'
    | 'breakoutRoomsUpdated'
    | 'browserSupport'
    | 'cameraError'
    | 'chatUpdated'
    | 'computePressureChanged'
    | 'contentSharingParticipantsChanged'
    | 'dataChannelClosed'
    | 'dataChannelOpened'
    | 'designationChange'
    | 'deviceListChanged'
    | 'displayNameChange'
    | 'dominantSpeakerChanged'
    | 'emailChange'
    | 'endpointTextMessageReceived'
    | 'errorOccurred'
    | 'faceLandmarkDetected'
    | 'feedbackPromptDisplayed'
    | 'feedbackSubmitted'
    | 'filmstripDisplayChanged'
    | 'incomingMessage'
    | 'knockingParticipant'
    | 'largeVideoChanged'
    | 'log'
    | 'micError'
    | 'nonParticipantMessageReceived'
    | 'organisationChange'
    | 'outgoingMessage'
    | 'p2pStatusChanged'
    | 'participantJoined'
    | 'participantKickedOut'
    | 'participantLeft'
    | 'participantRoleChanged'
    | 'passwordRequired'
    | 'proxyConnectionEvent'
    | 'raiseHandUpdated'
    | 'readyToClose'
    | 'recordingStatusChanged'
    | 'screenSharingStatusChanged'
    | 'subjectChange'
    | 'suspendDetected'
    | 'tileViewChanged'
    | 'videoAvailabilityChanged'
    | 'videoConferenceJoined'
    | 'videoConferenceLeft'
    | 'videoMuteStatusChanged'
    | 'videoQualityChanged';

/** Every event name, for iterating or validating. */
export const MEETHOUR_EVENTS: readonly MeetHourEventName[] = [
    'audioAvailabilityChanged',
    'audioMuteStatusChanged',
    'audioOrVideoSharingToggled',
    'avatarChanged',
    'breakoutRoomsUpdated',
    'browserSupport',
    'cameraError',
    'chatUpdated',
    'computePressureChanged',
    'contentSharingParticipantsChanged',
    'dataChannelClosed',
    'dataChannelOpened',
    'designationChange',
    'deviceListChanged',
    'displayNameChange',
    'dominantSpeakerChanged',
    'emailChange',
    'endpointTextMessageReceived',
    'errorOccurred',
    'faceLandmarkDetected',
    'feedbackPromptDisplayed',
    'feedbackSubmitted',
    'filmstripDisplayChanged',
    'incomingMessage',
    'knockingParticipant',
    'largeVideoChanged',
    'log',
    'micError',
    'nonParticipantMessageReceived',
    'organisationChange',
    'outgoingMessage',
    'p2pStatusChanged',
    'participantJoined',
    'participantKickedOut',
    'participantLeft',
    'participantRoleChanged',
    'passwordRequired',
    'proxyConnectionEvent',
    'raiseHandUpdated',
    'readyToClose',
    'recordingStatusChanged',
    'screenSharingStatusChanged',
    'subjectChange',
    'suspendDetected',
    'tileViewChanged',
    'videoAvailabilityChanged',
    'videoConferenceJoined',
    'videoConferenceLeft',
    'videoMuteStatusChanged',
    'videoQualityChanged'
];

/** Commands accepted by `api.executeCommand(name, ...args)`. */
export type MeetHourCommandName =
    | 'addBreakoutRoom'
    | 'answerKnockingParticipant'
    | 'approveVideo'
    | 'askToUnmute'
    | 'autoAssignToBreakoutRooms'
    | 'avatarUrl'
    | 'cancelPrivateChat'
    | 'closeBreakoutRoom'
    | 'displayName'
    | 'e2eeKey'
    | 'email'
    | 'endConference'
    | 'grantModerator'
    | 'hangup'
    | 'initiatePrivateChat'
    | 'joinBreakoutRoom'
    | 'kickParticipant'
    | 'localSubject'
    | 'muteEveryone'
    | 'overwriteConfig'
    | 'password'
    | 'pinParticipant'
    | 'rejectParticipant'
    | 'removeBreakoutRoom'
    | 'resizeFilmStrip'
    | 'resizeLargeVideo'
    | 'sendCameraFacingMode'
    | 'sendChatMessage'
    | 'sendEndpointTextMessage'
    | 'sendParticipantToRoom'
    | 'sendTones'
    | 'setAssumedBandwidthBps'
    | 'setFollowMe'
    | 'setLargeVideoParticipant'
    | 'setMediaEncryptionKey'
    | 'setNoiseSuppressionEnabled'
    | 'setParticipantVolume'
    | 'setSubtitles'
    | 'setTileView'
    | 'setVideoQuality'
    | 'showNotification'
    | 'startRecording'
    | 'stopRecording'
    | 'stopShareVideo'
    | 'subject'
    | 'submitFeedback'
    | 'toggleAudio'
    | 'toggleCamera'
    | 'toggleCameraMirror'
    | 'toggleChat'
    | 'toggleFilmStrip'
    | 'toggleLobby'
    | 'toggleRaiseHand'
    | 'toggleShareScreen'
    | 'toggleTileView'
    | 'toggleVideo';

/** Handlers keyed by event name. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MeetHourEventHandlers = Partial<Record<MeetHourEventName, (payload: any) => void>>;
