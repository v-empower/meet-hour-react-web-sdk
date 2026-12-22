# Changelog

## 2.1.0 - 2026-12-22

### Added
- `MeetHourClient`: a client for the whole public v1.2 API (111 endpoints from `spec/endpoints.json`), grouped by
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

### Changed
- `API_BASE_URL` and the other constants stay in `src/constants`; the client keeps no module-level state.

### Deprecated
- The static `ApiServices` default export and its methods (still working, same behaviour as 2.0.x), and the old
  names `getRefreshToken`, `userDetails`, `timezone`, `contactsList`, `recordingsList`.

### Removed
- Committed `.DS_Store` files.
