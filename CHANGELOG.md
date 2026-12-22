# Changelog

## 2.1.0

- `MeetHourMeeting` disposes the External API (removes the iframe and its listeners) when it unmounts.
- Changing `domain`, `roomName`, `apiKey`, `jwt`, `pcode` or `release` disposes the current meeting and creates a new one. Other options are read when the meeting is created; give the component a new `key` to apply new values (see the README).
- Changing callbacks no longer has any effect on the running meeting; the latest `onReadyToClose` is called.
- `getIFrameRef` now receives the meeting's `<iframe>` element, as its name says. It used to receive the wrapper `<div>`: use the new `getParentNodeRef` for that.
- Types: removed `getCustomAvatarBackgrounds`, `getDeploymentInfo`, `isModerationOn` and `isParticipantForceMuted`, which the v2.4.6 External API does not have. `getIFrame()` returns `HTMLIFrameElement`. `apiBaseURL` is optional.
- The `release` prop is documented as a Meet Hour External API release (e.g. `v2.4.6`).
- README: example link points to the React example folder; lifecycle and `key` pattern documented.

## 2.0.6

- `completedMeetings` calls `meeting/completedmeetings`. Tagged on GitHub; not published to npm.
