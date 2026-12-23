# Changelog

## 2.1.0 - 2026-12-22

### Added
- Webinar registration (portal PR v-empower/MeetHour-Dashboard-Laravel#1576): `viewRegistration`, `updateRegistration`,
  `uploadRegistrationMedia`, `viewRegistrant`, `deleteRegistrants`, `resendRegistrantEmail`, `importRegistrants`,
  `exportRegistrants` (CSV text) and `listWebinarPayments`; `scheduleWebinar` takes `registration` and `notify`.
  Typed settings: `WebinarRegistrationSettings`, `WebinarRegistrationQuestion`, `WebinarLanding`, `WebinarPrice`
  (major units), `WebinarReminderOffset`, `WebinarRegistrantInput`.
- Webinar participants (portal PR v-empower/MeetHour-Dashboard-Laravel#1581): `listParticipants`, `addParticipant`,
  `updateParticipant`, `removeParticipant`.
- File uploads: endpoints with file fields send `multipart/form-data` when a file (`Blob` / `File`, bytes or
  `{ data, filename, contentType }`) is given, with nested fields in bracket notation; otherwise JSON.
- Text responses: `exportRegistrants` returns the CSV body as a string; error answers still raise `MeetHourApiError`.
- Meeting options `presentation_mode`, `share_audio`, `share_video` (`0 | 1`, optional) on `scheduleMeeting`,
  `editMeeting`, `editPersonalMeeting` and on `ScheduleMeetingType` / `EditMeetingType`; sent only when set (omitted on
  schedule = on, omitted on edit = unchanged). Needs portal PR v-empower/MeetHour-Dashboard-Laravel#1563; older servers
  ignore them.
- `MeetHourClient`: a client for the whole public v1.2 API (114 endpoints from `spec/endpoints.json`), grouped by
  module (`client.meetings.scheduleMeeting(...)`) and flat (`client.scheduleMeeting(...)`).
- Per-instance options: `baseUrl`, `apiVersion`, `timeout`, `accessToken`, `clientId`, `clientSecret`,
  `refreshToken`, and an injectable `transport`.
- `login()` / `refreshToken()` store tokens on the client; one automatic refresh and retry on HTTP 401.
- Typed request interfaces for every endpoint (`src/types/requests.ts`); required fields are checked before sending,
  extra keys pass through.
- Errors: `MeetHourApiError` (HTTP >= 400 or `success: false`), `MeetHourValidationError`, `MeetHourNetworkError`.
- `meet-hour-react-web-sdk/server`: a Node-safe entry (no React/DOM imports, CommonJS build) with the client,
  `verifySignature(rawBody, signature, secret)` (HMAC-SHA256, constant-time) and `parseEvent(rawBody)` for webhooks.
- `forgotPassword` posts to `/api/v1.2/forgotpassword`.
- `MeetHourMeeting`: `themeMode`, `disableThemeMode`, `eventHandlers`, `onVideoConferenceJoined`,
  `onVideoConferenceLeft`, `width`, `height`, `e2eeKey`, `credentialless`, `getParentNodeRef` (the wrapper `<div>`);
  `apiBaseURL` is optional.
- Typings for every external API event (`MeetHourEventName`, `MEETHOUR_EVENTS`) and command (`MeetHourCommandName`),
  plus `listBreakoutRooms`.
- Jest tests, including a coverage test that fails if an endpoint in `spec/endpoints.json` has no method, and a live
  smoke test that runs only when `MEETHOUR_*` credentials are set.

### Supported versions
- React 17, 18 and 19 (`peerDependencies`: `^17.0.0 || ^18.0.0 || ^19.0.0`), Node.js 22 and later (`engines.node >=22`).
- CI matrix: Node 22 and 26 × React 17, 18 and 19 (lint, build, server-entry load check, Jest).

### Changed
- `getIFrameRef` now receives the meeting's `<iframe>` element, as its name says. It used to receive the wrapper
  `<div>`: use the new `getParentNodeRef` for that.
- `MeetHourMeeting` lifecycle: changing `domain`, `roomName`, `apiKey`, `jwt`, `pcode` or `release` disposes the
  current meeting and creates a new one. The other options (`configOverwrite`, `interfaceConfigOverwrite`, theme,
  size, `userInfo`, `devices`, `invitees`, `eventHandlers`, ...) are read when the meeting is created; give the
  component a new `key` to apply new values (see the README). Changing `onReadyToClose`, `onVideoConferenceJoined` or
  `onVideoConferenceLeft` does not recreate the meeting, and the latest callback is the one called.
- `IMeetHourExternalApi`: removed `getCustomAvatarBackgrounds`, `getDeploymentInfo`, `isModerationOn` and
  `isParticipantForceMuted`, which the v2.4.6 External API does not have; `getIFrame()` returns `HTMLIFrameElement`.
- The `release` prop is documented as a Meet Hour External API release (e.g. `v2.4.6`).
- Visitors mode removed from meetings (portal PR v-empower/MeetHour-Dashboard-Laravel#1579): `enable_visitors_mode`,
  `visitors_toggle_mode` and `visitors_auto_promote` are no longer in the `scheduleMeeting` / `editMeeting` request
  types; the API accepts and ignores them. They were never in a released type, so nothing is deprecated.
  `allow_join_before_host` and webinar `setup.visitors` / `visitorsToggleMode` are unchanged.
- Built with the latest toolchain: TypeScript 6.0, Jest 30; component tests no longer use enzyme, so they run on
  React 17, 18 and 19.
- Lint: ESLint 9 with a flat `eslint.config.js` (`typescript-eslint` 8, `@stylistic/eslint-plugin` 6,
  `eslint-plugin-import-x`, `eslint-plugin-perfectionist`, `eslint-plugin-react`), replacing `@jitsi/eslint-config`,
  which only runs on ESLint 8. Its rules are ported one-for-one.
- `axios` ^1.22.0 (the lockfile had 1.2.2). Release tooling updated: webpack 5.114, webpack-cli 7, webpack-dev-server 6,
  babel-loader 10; `npm run watch` uses `tsc --watch` instead of the unmaintained `watch` package.
- `weeklyWeekDays` (schedule / edit meeting) is an array of numbers, as the API expects; `ScheduleMeetingType` changed
  from `number` to `number[]`.
- `API_BASE_URL` and the other constants stay in `src/constants`; the client keeps no module-level state.

### Fixed
- `MeetHourMeeting` disposes the External API (removes the iframe and its listeners) when it unmounts; before, every
  remount left the old meeting running.
- README: the example link points to the React example folder (the old path 404s); `apiBaseUR` typo.
- `login` / `refreshToken` reject with `MeetHourApiError` when the answer has no `access_token`: wrong credentials
  come back as HTTP 200 with `{ "error": "invalid_grant", ... }`. The error keeps the status as received, takes its
  message from `error_description`, `message` or `error`, and its `code` from `error` (e.g. `invalid_grant`).
- `getTimezones` / `getCountries` send the Bearer token (the API answers 401 without a signed-in user).
- `addContactsToGroup` / `removeContactsFromGroup`: `contact_id` is a list of contact IDs
  (`Array<number | string> | number | string`); a single ID is sent as a one-item list.

### Deprecated
- The static `ApiServices` default export and its methods (still working, same behaviour as 2.0.x), and the old
  names `getRefreshToken`, `userDetails`, `timezone`, `contactsList`, `recordingsList`.

### Removed
- Committed `.DS_Store` files.

## 2.0.6

- `completedMeetings` calls `meeting/completedmeetings`. Tagged on GitHub; not published to npm (2.1.0 includes it).
