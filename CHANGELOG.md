# Changelog

## 2.1.0 - 2026-12-22

### Added
- Meeting options `presentation_mode`, `share_audio`, `share_video` (`0 | 1`, optional) on `scheduleMeeting`,
  `editMeeting`, `editPersonalMeeting` and on `ScheduleMeetingType` / `EditMeetingType`; sent only when set (omitted on
  schedule = on, omitted on edit = unchanged). Needs portal PR v-empower/MeetHour-Dashboard-Laravel#1563; older servers
  ignore them.
- `MeetHourClient`: a client for the whole public v1.2 API (101 endpoints from `spec/endpoints.json`), grouped by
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
  `onVideoConferenceLeft`, `width`, `height`, `e2eeKey`, `credentialless`; `apiBaseURL` is optional.
- Typings for every external API event (`MeetHourEventName`, `MEETHOUR_EVENTS`) and command (`MeetHourCommandName`),
  plus `listBreakoutRooms`.
- Jest tests, including a coverage test that fails if an endpoint in `spec/endpoints.json` has no method, and a live
  smoke test that runs only when `MEETHOUR_*` credentials are set.

### Supported versions
- React 17, 18 and 19 (`peerDependencies`: `^17.0.0 || ^18.0.0 || ^19.0.0`), Node.js 22 and later (`engines.node >=22`).
- CI matrix: Node 22 and 26 × React 17, 18 and 19 (lint, build, server-entry load check, Jest).

### Changed
- Built with the latest toolchain: TypeScript 6.0, Jest 30, `@jitsi/eslint-config` 6 (ESLint 8.57,
  `typescript-eslint` 8); component tests no longer use enzyme, so they run on React 17, 18 and 19.
- `weeklyWeekDays` (schedule / edit meeting) is an array of numbers, as the API expects; `ScheduleMeetingType` changed
  from `number` to `number[]`.
- `API_BASE_URL` and the other constants stay in `src/constants`; the client keeps no module-level state.

### Deprecated
- The static `ApiServices` default export and its methods (still working, same behaviour as 2.0.x), and the old
  names `getRefreshToken`, `userDetails`, `timezone`, `contactsList`, `recordingsList`.

### Removed
- Committed `.DS_Store` files.
