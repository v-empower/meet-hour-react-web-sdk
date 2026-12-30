# meet-hour-react-web-sdk

React SDK for Meet Hour - (Typescript | Javascript Support)

[Meet Hour - 100% free video conference solution](https://meethour.io)
Meet Hour is 100% free video conference solution with End to End Encrypted and many other features such as lobby mode, Donor box & Click&Pledge Connect for fundraising, Video call recording, Youtube Live Stream etc.

# Features: 

    ✅  Free Unlimited Time Group Video Conference
    ✅  Upto 100 Participants Group Meeting
    ✅  Free Video Conference Recording
    ✅  YouTube Live Stream
    ✅  Raise funds via Click&Pledge Connect & DonorBox
    ✅  Virtual Background
    ✅  Live Pad
    ✅  Screensharing on Desktop & Mobile and many other features.

# Try out one free session -

    1. Website - https://meethour.io
    2. Android - https://bit.ly/2U239ll
    3. iOS - https://apple.co/3k8Rpbn

# MeetHour SDK Implementation - Steps

1. Sign up at [meethour.io](https://meethour.io) on the Developer plan or higher, then get your API key and OAuth client from the Developers page of the [portal](https://portal.meethour.io). The free trial is 2 days without a card, or 5 days if you add a card.
2. SDK Example Link - https://github.com/v-empower/MeetHour-Web-MobileSDKs
3. API Documentation Link - https://docs.v-empower.com/docs/MeetHour-API/

## NPM Package
```
https://www.npmjs.com/package/meet-hour-react-web-sdk
```

## Install

```bash
npm install meet-hour-react-web-sdk
```

> **Until 2.1.0 is on npm** (npm still has 2.0.5), build this README's version from the `master` branch and install
> the packed file:
>
> ```bash
> git clone https://github.com/v-empower/meet-hour-react-web-sdk.git
> cd meet-hour-react-web-sdk
> npm ci && npm run build && npm pack          # writes meet-hour-react-web-sdk-2.1.0.tgz
> cd /path/to/your-app
> npm install /path/to/meet-hour-react-web-sdk/meet-hour-react-web-sdk-2.1.0.tgz
> ```

### Supported versions

| | Supported | Tested in CI |
|---|---|---|
| React / react-dom | 17, 18, 19 (`^17.0.0 \|\| ^18.0.0 \|\| ^19.0.0`) | 17, 18, 19 |
| Node.js (server entry, build, tests) | 22 and later (`engines.node >=22`, the oldest maintained LTS) | 22, 26 |
| TypeScript (typings) | built with TypeScript 6.0 | |

Every React major is tested on the oldest maintained Node LTS (22) and the newest Node (26).

> ### ⚠️ Keep the client secret on your backend
> `clientSecret`, `login()` and `refreshToken()` need your OAuth client secret. **Never put the
> client secret (or a user's password) in browser code**: anyone can read it from your bundle.
> Call `login` from your server (Node/Express: `meet-hour-react-web-sdk/server`), then give the
> browser only a short-lived access token or the meeting JWT it needs.

## Quick start

### Backend (Node / Express)

```ts
import express from 'express';
import { MeetHourClient, verifySignature, parseEvent } from 'meet-hour-react-web-sdk/server';

const meethour = new MeetHourClient({
    clientId: process.env.MEETHOUR_CLIENT_ID,
    clientSecret: process.env.MEETHOUR_CLIENT_SECRET
});

await meethour.login({ username: process.env.MEETHOUR_USERNAME!, password: process.env.MEETHOUR_PASSWORD! });

const app = express();

app.post('/api/meetings', express.json(), async (req, res) => {
    const meeting = await meethour.meetings.scheduleMeeting({
        meeting_name: 'Weekly sync',
        passcode: '123456',
        meeting_date: '2026-12-30',
        meeting_time: '10:00',
        meeting_meridiem: 'AM',
        duration_hr: 1,
        duration_min: 0,
        timezone: 'Asia/Kolkata'
    });
    const { jwt } = await meethour.generateJwt({ meeting_id: meeting.data.meeting_id });

    res.json({ meetingId: meeting.data.meeting_id, jwt });
});

// Webhooks: verify the X-Signature header against the raw body.
app.post('/webhooks/meethour', express.raw({ type: 'application/json' }), (req, res) => {
    if (!verifySignature(req.body, req.header('X-Signature'), process.env.MEETHOUR_WEBHOOK_SECRET!)) {
        return res.sendStatus(401);
    }
    const event = parseEvent(req.body); // { event_type, event_id, timestamp, data }

    if (event.event_type === 'save_meeting_recording') { /* ... */ }
    res.sendStatus(200);
});
```

The `/server` entry has no React or DOM imports and is built as CommonJS, so it works with
`require` and `import` in Node 22+.

### Browser (React)

```tsx
import { MeetHourClient, MeetHourMeeting, MeetHourApiError } from 'meet-hour-react-web-sdk';

// accessToken comes from your backend, never from login() in the browser.
const client = new MeetHourClient({ accessToken });

try {
    const upcoming = await client.meetings.upcomingMeetings({ limit: 10, page: 1 });
} catch (e) {
    if (e instanceof MeetHourApiError) console.error(e.status, e.code, e.message, e.errors);
}

<MeetHourMeeting
    apiKey={apiKey}          // Developers page
    roomName={meetingId}
    jwt={jwtFromBackend}     // generateJwt (moderator) or webinarToken (webinar role)
    themeMode="dark"
    onVideoConferenceJoined={e => console.log('joined', e)}
    eventHandlers={{ participantLeft: e => console.log('left', e) }}
/>;
```

## Client

```ts
new MeetHourClient({
    baseUrl: 'https://api.meethour.io', // default
    apiVersion: 'v1.2',                  // default
    timeout: 30000,                      // ms, default
    accessToken,                         // Bearer token
    clientId, clientSecret, refreshToken, // backend only: login / refresh / auto-refresh
    transport                            // optional custom HTTP transport (default axios)
});
```

- All state is per instance: create one client per user or tenant.
- `login()` / `refreshToken()` store the returned `access_token` and `refresh_token` on the client.
- On HTTP 401, when a refresh token and client credentials are set, the client refreshes once and
  retries the call once.
- Every method takes a typed request object (`ScheduleMeetingRequest`, ...). Required fields are
  checked before sending; unknown extra keys are sent as-is, so new API fields work without an SDK release.
- Methods resolve with the decoded JSON body.
- `client.call(name, body)` calls any endpoint by its name in `spec/endpoints.json`.
- A custom `transport` receives `body` as a JSON object or, for uploads, a `FormData` (leave Content-Type to the
  HTTP stack), and `responseType: 'text'` for CSV endpoints (return the body unparsed).

### Meeting options: presentation mode, share audio, share video

`scheduleMeeting`, `editMeeting` and `editPersonalMeeting` take three optional toggles, `presentation_mode`,
`share_audio` and `share_video` (`1` on, `0` off). They are sent only when set: on schedule, leaving one out turns the
option on; on edit, leaving it out keeps the saved value. They can also be sent as `meeting_settings` keys
(`PRESENTATION_MODE`, `SHARE_AUDIO`, `SHARE_VIDEO`) or as `options[]` entries; the first one sent decides. They need
the portal change from v-empower/MeetHour-Dashboard-Laravel#1563; an older server ignores them.

```ts
await client.meetings.scheduleMeeting({ ...meeting, presentation_mode: 1, share_audio: 1, share_video: 0 });
```

Visitors mode is no longer a meeting option (portal PR v-empower/MeetHour-Dashboard-Laravel#1579):
`enable_visitors_mode`, `visitors_toggle_mode` and `visitors_auto_promote` are not part of the `scheduleMeeting` /
`editMeeting` types; the API accepts and ignores them, whether top level, in `meeting_settings` or in `options[]`.
Webinar audience settings (`setup.visitors`, `visitorsToggleMode`) and `allow_join_before_host` are unchanged.

### Full HD / Ultra HD video

`ScheduleMeetingType` and `EditMeetingType` take an optional `video_quality`: `'1080'` (Full HD), `'2160'` (Ultra HD / 4K), `'auto'`, or `''` to use the account's Config Settings. Leave it out on edit to keep the saved value. Full HD / Ultra HD need the meeting owner's plan (Developer, Webinar, Enterprise or Enterprise Self Host) or exclusive access from Meet Hour; otherwise the API answers code `1151` (an unknown value answers `1152`). `GenerateJwtType.config.customResolution` also accepts `1080` and `2160`.

```ts
// Schedule a meeting in Full HD
const meeting = await ApiServices.scheduleMeeting(token, {
    meeting_name: 'Product demo',
    passcode: '123456',
    meeting_date: '15-01-2027',
    meeting_time: '10:00',
    meeting_meridiem: 'AM',
    timezone: 'America/New_York',
    video_quality: '1080', // '2160' = Ultra HD, 'auto', or '' = the account's Config Settings
});
if (meeting.code === 1151) {
    // The plan does not include Full HD / Ultra HD
}

// Start a join token in Ultra HD: a starting quality and ceiling, not a lock
// (720, 480, 360 or 240 still lock the meeting to that quality).
const { jwt } = await ApiServices.generateJwt(token, {
    meeting_id: meeting.data.meeting_id,
    config: { customResolution: 2160 },
});
```

In the meeting, Ultra HD is used only in one-to-one calls and Full HD for up to two videos at once; the quality steps down automatically on hot or slow devices, on cameras that cannot capture it and on slow connections. The mobile apps receive Full HD but never send it.

### Webinar registration, registrants, payments and participants

- `viewRegistration` / `updateRegistration` read and change the registration settings: `mode` (`none` | `page` |
  `external`), `capacity`, `closes_at`, standard `fields`, custom `questions`, landing page content (`landing`),
  `price` (in **major** units, e.g. `19.99`; responses report minor units) and `reminders` (`1440`, `60`, `15` minutes).
  `scheduleWebinar` takes the same `registration` settings (without price, reminders and banner) and `notify`
  (default `false`).
- **File uploads:** `updateRegistration({ banner })` and `uploadRegistrationMedia({ kind, file })` take a `Blob` /
  `File`, bytes (`Uint8Array`, Node's `Buffer`, `ArrayBuffer`) or `{ data, filename, contentType }`. When a file is
  present the request is sent as `multipart/form-data` (other fields as form fields, nested values in bracket notation,
  booleans as `1` / `0`); without a file it is JSON as usual. Empty lists can't be expressed in a form: send those in a
  call without a file.
- `exportRegistrants` returns the registrants as **CSV text** (a string, not JSON); errors still raise `MeetHourApiError`.
- `listParticipants`, `addParticipant` (`name` and `role` required), `updateParticipant` and `removeParticipant` manage
  a webinar's participants.

```ts
await client.webinars.updateRegistration({ room, mode: 'page', capacity: 200, banner: fileInput.files[0],
    questions: [ { label: 'Company', type: 'text', required: true } ], price: { amount: 19.99, currency: 'usd' } });
const csv: string = await client.webinars.exportRegistrants({ room });
```

### Errors

| Error | When | Fields |
|---|---|---|
| `MeetHourApiError` | HTTP >= 400, HTTP 200 with `success: false`, or a `login` / `refreshToken` answer without `access_token` (wrong credentials: HTTP 200 `invalid_grant`, kept as `status` 200, `code` `invalid_grant`) | `status`, `code`, `message`, `errors`, `body` |
| `MeetHourValidationError` (extends `MeetHourApiError`) | a required field is missing; nothing is sent | `missing`, `errors`, `status = 0` |
| `MeetHourNetworkError` | no HTTP answer (DNS, connection, timeout) | `message`, `originalError` / `cause` |

## API methods

Every endpoint of the public v1.2 API (`spec/endpoints.json`, 114 endpoints). Each one is
reachable grouped (`client.meetings.scheduleMeeting(body)`) and flat (`client.scheduleMeeting(body)`).
Endpoints used only by Meet Hour's own apps and conference servers (registration, social login, SMS/e-mail
verification, moderator options, ...) are private and not part of the SDK.

| Module | Method (grouped: `client.<module>.<method>`, flat: `client.<method>`) | HTTP | Path | Required fields |
|---|---|---|---|---|
| `auth` | `login` | POST | `/oauth/token` | `client_id`, `client_secret`, `username`, `password` |
| `auth` | `refreshToken` | POST | `/oauth/token` | `client_id`, `client_secret`, `refresh_token` |
| `meetings` | `generateJwt` | POST | `/api/{version}/getjwt` | `meeting_id` |
| `auth` | `forgotPassword` | POST | `/api/{version}/forgotpassword` | `client_id`, `client_secret`, `email` |
| `account` | `getUserDetailsFromToken` | GET | `/api/{version}/userdetails` | — |
| `utility` | `getCountries` | POST | `/api/{version}/getCountrylist` | — |
| `utility` | `getTimezones` | POST | `/api/{version}/getTimezone` | — |
| `account` | `getDashboard` | POST | `/api/{version}/customer/dashboard` | — |
| `account` | `changePassword` | POST | `/api/{version}/customer/changepassword` | `connewpwd`, `cpwd`, `newpwd` |
| `account` | `editProfile` | POST | `/api/{version}/customer/editprofile` | `email`, `mobile`, `name` |
| `contacts` | `addContact` | POST | `/api/{version}/customer/addcontact` | `email`, `firstname` |
| `contacts` | `editContact` | POST | `/api/{version}/customer/editcontact` | `contact_id`, `email`, `firstname` |
| `contacts` | `deleteContact` | POST | `/api/{version}/customer/deletecontact` | `contact_id` |
| `contacts` | `addGroup` | POST | `/api/{version}/customer/addgroup` | `name` |
| `contacts` | `editGroup` | POST | `/api/{version}/customer/editgroup` | `group_id`, `name` |
| `contacts` | `deleteGroup` | POST | `/api/{version}/customer/deletegroup` | `group_id` |
| `contacts` | `listGroups` | POST | `/api/{version}/customer/groups` | — |
| `contacts` | `listContacts` | POST | `/api/{version}/customer/contacts` | — |
| `contacts` | `addContactToGroup` | POST | `/api/{version}/customer/addcontacttogroup` | `contact_id`, `group_id` |
| `contacts` | `listGroupContacts` | POST | `/api/{version}/customer/groupcontacts` | `group_id` |
| `hosts` | `addHost` | POST | `/api/{version}/customer/addhost` | `subscription_id`, `usercontact_id` |
| `hosts` | `editHost` | POST | `/api/{version}/customer/edithost` | `host_id`, `usercontact_id` |
| `hosts` | `deleteHost` | POST | `/api/{version}/customer/deletehost` | `host_id` |
| `hosts` | `listHosts` | POST | `/api/{version}/customer/hosts` | — |
| `hosts` | `listHostPermissions` | POST | `/api/{version}/customer/hostpermissions` | — |
| `hosts` | `saveHostPermissions` | POST | `/api/{version}/customer/savehostpermissions` | `host_id` |
| `hosts` | `getHostPermissions` | POST | `/api/{version}/customer/gethostpermissions` | `host_id` |
| `account` | `getUserDetails` | POST | `/api/{version}/customer/user_details` | — |
| `account` | `setThemeMode` | POST | `/api/{version}/customer/theme_mode` | `theme_mode` |
| `account` | `getParallelMeetings` | POST | `/api/{version}/customer/parallelmeeting` | — |
| `meetings` | `upcomingMeetings` | POST | `/api/{version}/meeting/upcomingmeetings` | — |
| `meetings` | `completedMeetings` | POST | `/api/{version}/meeting/completedmeetings` | — |
| `meetings` | `missedMeetings` | POST | `/api/{version}/meeting/missedmeetings` | — |
| `meetings` | `personalRoom` | POST | `/api/{version}/meeting/personalroom` | — |
| `meetings` | `deleteMeeting` | POST | `/api/{version}/meeting/deletemeeting` | `meeting_id` |
| `contacts` | `searchContacts` | POST | `/api/{version}/meeting/getContactSearch` | `search_string` |
| `meetings` | `removeAttendee` | POST | `/api/{version}/meeting/removeAttendeeMeeting` | `id` |
| `meetings` | `scheduleMeeting` | POST | `/api/{version}/meeting/schedulemeeting` | `duration_hr`, `duration_min`, `meeting_date`, `meeting_meridiem`, `meeting_name`, `meeting_time`, `passcode`, `timezone` |
| `meetings` | `editMeeting` | POST | `/api/{version}/meeting/editmeeting` | `duration_hr`, `duration_min`, `meeting_date`, `meeting_id`, `meeting_meridiem`, `meeting_time`, `timezone` |
| `meetings` | `viewMeeting` | POST | `/api/{version}/meeting/viewmeeting` | `meeting_id` |
| `subscriptions` | `mySubscription` | POST | `/api/{version}/subscription/mysubscription` | — |
| `subscriptions` | `cancelSubscription` | POST | `/api/{version}/subscription/cancelSubscription` | — |
| `subscriptions` | `resumeSubscription` | POST | `/api/{version}/subscription/resumeSubscription` | — |
| `subscriptions` | `refundPreview` | POST | `/api/{version}/subscription/refundPreview` | — |
| `subscriptions` | `pauseSubscription` | POST | `/api/{version}/subscription/pauseSubscription` | `months` |
| `subscriptions` | `cancelScheduledChange` | POST | `/api/{version}/subscription/cancelScheduledChange` | — |
| `subscriptions` | `updateLicenceQuantity` | POST | `/api/{version}/subscription/updateLicenceQty` | — |
| `subscriptions` | `updateSubscription` | POST | `/api/{version}/subscription/updateSubscription` | — |
| `account` | `getCurrentSubscriptionFeatures` | POST | `/api/{version}/customer/currentSubscriptionFeatures` | — |
| `notifications` | `saveNotificationSettings` | POST | `/api/{version}/customer/notifications` | `email_notification`, `participant_notify_email`, `push_notification`, `sms_notification` |
| `storage` | `saveLiveStreamSettings` | POST | `/api/{version}/customer/savelivestreamsettings` | — |
| `storage` | `saveDefaultLiveStreamSettings` | POST | `/api/{version}/customer/default_livestream_settings` | — |
| `storage` | `saveDropboxToken` | POST | `/api/{version}/customer/savedropboxtoken` | `dropbox_token`, `expires`, `meeting_id`, `refresh_token` |
| `storage` | `saveOneDriveToken` | POST | `/api/{version}/customer/saveonedrivetoken` | `expires_in`, `meeting_id`, `onedrive_token`, `refresh_token` |
| `meetings` | `archiveMeeting` | POST | `/api/{version}/meeting/archivemeeting` | `id` or `meeting_id` |
| `meetings` | `archivedMeetings` | POST | `/api/{version}/meeting/archivmeetinglist` | — |
| `meetings` | `editPersonalMeeting` | POST | `/api/{version}/meeting/editpersonal_meeting` | `id`, `meeting_description`, `meeting_id`, `meeting_name`, `meeting_password` |
| `meetings` | `cancelMeeting` | POST | `/api/{version}/meeting/cancelmeeting` | `meeting_id` |
| `meetings` | `updateOccurrence` | POST | `/api/{version}/meeting/update-occurrence` | `meeting_date`, `meeting_id`, `meeting_meridiem`, `meeting_time`, `occurrence_id`, `timezone` |
| `meetings` | `deleteOccurrence` | POST | `/api/{version}/meeting/delete-meeting-occurrence` | — |
| `recordings` | `listRecordings` | POST | `/api/{version}/customer/videorecordinglist` | — |
| `recordings` | `deleteRecording` | POST | `/api/{version}/customer/deleterecording` | `recording_id` |
| `account` | `convertToFreeAccount` | POST | `/api/{version}/customer/convert_to_free_account` | — |
| `storage` | `saveDefaultStorage` | POST | `/api/{version}/customer/save_default_storage` | `default_recording_storage` |
| `contacts` | `addContactsToGroup` | POST | `/api/{version}/customer/addmultiplecontactstogroup` | `contact_id`, `group_id` |
| `contacts` | `removeContactsFromGroup` | POST | `/api/{version}/customer/removemultiplecontactsfromgroup` | `contact_id`, `group_id` |
| `contacts` | `importGroupContacts` | POST | `/api/{version}/customer/importgroupcontacts` | `group_id` |
| `account` | `getAvailableFeatures` | POST | `/api/{version}/customer/available_features` | — |
| `account` | `deleteAccount` | POST | `/api/{version}/customer/delete_account` | `email` |
| `recordings` | `getRecording` | POST | `/api/{version}/customer/getsinglerecording` | `recording_id` |
| `analytics` | `listAnalytics` | POST | `/api/{version}/customer/analytics` | — |
| `notifications` | `notificationCentre` | POST | `/api/{version}/customer/notification_centre` | — |
| `notifications` | `markNotificationsRead` | POST | `/api/{version}/customer/notification_centre/read` | `ids` |
| `notifications` | `registerDevice` | POST | `/api/{version}/customer/notification_centre/device` | `token` |
| `analytics` | `usageAnalytics` | POST | `/api/{version}/customer/usage_analytics` | — |
| `analytics` | `meetingAnalytics` | POST | `/api/{version}/customer/meeting_analytics` | `meeting_id` |
| `analytics` | `meetingFeedback` | POST | `/api/{version}/customer/meeting_feedback` | — |
| `recordings` | `listTranscriptions` | POST | `/api/{version}/customer/transcriptionslist` | — |
| `recordings` | `viewTranscription` | POST | `/api/{version}/customer/viewtranscription` | `transcription_id` |
| `recordings` | `getTranscriptionQuota` | POST | `/api/{version}/customer/transcriptionquota` | — |
| `account` | `saveLanguagePreference` | POST | `/api/{version}/customer/save_language_preference` | `language` |
| `account` | `getLanguages` | POST | `/api/{version}/customer/getLanguages` | — |
| `subscriptions` | `listUserSubscriptions` | POST | `/api/{version}/customer/list_user_subcriptions` | — |
| `subscriptions` | `switchSubscription` | POST | `/api/{version}/customer/switch-subscription` | `subscription_id` |
| `meetings` | `changeMeetingSubscription` | POST | `/api/{version}/meeting/changeSubscription` | `meeting_id`, `subscription_id` |
| `subscriptions` | `defaultSubscriptionMeetingInvitation` | POST | `/api/{version}/customer/default-subscription-meeting-invitation` | `subscription_id` |
| `meetings` | `addParticipants` | POST | `/api/{version}/meeting/add-participants-to-meeting` | `meeting_id`, `participants` |
| `contacts` | `copyContacts` | POST | `/api/{version}/customer/copymultiplecontacts` | — |
| `contacts` | `moveContacts` | POST | `/api/{version}/customer/movemultiplecontacts` | — |
| `contacts` | `assignContacts` | POST | `/api/{version}/customer/assign_contacts` | — |
| `storage` | `oneDriveAuth` | POST | `/api/{version}/customer/onedriveauth` | `code`, `code_verifier`, `grant_type`, `redirect_uri`, `refresh_token` |
| `storage` | `logoutCloudProviders` | POST | `/api/{version}/customer/logoutCloudProviders` | `provider` |
| `account` | `saveVoiceClonePreference` | POST | `/api/{version}/customer/saveVoiceClonepreference` | `voiceClone` |
| `webinars` | `scheduleWebinar` | POST | `/api/{version}/webinar/schedule` | `startAt`, `endAt` |
| `webinars` | `viewWebinar` | POST | `/api/{version}/webinar/view` | `room` |
| `webinars` | `listWebinars` | POST | `/api/{version}/webinar/list` | — |
| `webinars` | `deleteWebinar` | POST | `/api/{version}/webinar/delete` | `room` |
| `webinars` | `webinarToken` | POST | `/api/{version}/webinar/token` | `room` |
| `webinars` | `createRegistrant` | POST | `/api/{version}/webinar/registrants/create` | `room`, `email`, `first_name` |
| `webinars` | `listRegistrants` | POST | `/api/{version}/webinar/registrants/list` | `room` |
| `webinars` | `viewRegistration` | POST | `/api/{version}/webinar/registration/view` | — |
| `webinars` | `updateRegistration` (multipart when `banner` is a file) | POST | `/api/{version}/webinar/registration/update` | — |
| `webinars` | `uploadRegistrationMedia` (multipart when `file` is a file) | POST | `/api/{version}/webinar/registration/media` | `kind`, `file` |
| `webinars` | `viewRegistrant` | POST | `/api/{version}/webinar/registrants/view` | — |
| `webinars` | `deleteRegistrants` | POST | `/api/{version}/webinar/registrants/delete` | — |
| `webinars` | `resendRegistrantEmail` | POST | `/api/{version}/webinar/registrants/resend` | — |
| `webinars` | `importRegistrants` | POST | `/api/{version}/webinar/registrants/import` | — |
| `webinars` | `exportRegistrants` (returns CSV text) | POST | `/api/{version}/webinar/registrants/export` | — |
| `webinars` | `listWebinarPayments` | POST | `/api/{version}/webinar/payments/list` | — |
| `webinars` | `listParticipants` | POST | `/api/{version}/webinar/participants/list` | — |
| `webinars` | `addParticipant` | POST | `/api/{version}/webinar/participants/add` | `name`, `role` |
| `webinars` | `updateParticipant` | POST | `/api/{version}/webinar/participants/update` | — |
| `webinars` | `removeParticipant` | POST | `/api/{version}/webinar/participants/remove` | — |
| `analytics` | `meetingAnalyticsV13` | POST | `/api/v1.3/customer/meeting_analytics` | `meeting_id` |
```bash
npm ci
npm run lint
npm run build     # lib/ (ESM) + lib/cjs/server.js (CommonJS server entry)
npm test          # Jest
npm install --no-save react@17 react-dom@17 && npx jest   # run the tests on another React major
```

## Migrating from 2.0.x

Nothing breaks: the default export `ApiServices` and its static methods (`ApiServices.scheduleMeeting(token, body)`, ...)
still work, marked deprecated. They keep the 2.0.x behaviour of logging failures and resolving `undefined`.
New code should use `MeetHourClient`, which throws typed errors instead.

| 2.0.x / 1.0.x name | New method | Endpoint |
|---|---|---|
| `login` | `login` | `POST /oauth/token` |
| `getRefreshToken` | `refreshToken` | `POST /oauth/token` |
| `userDetails` | `getUserDetails` | `POST /api/v1.2/customer/user_details` |
| `generateJwt` | `generateJwt` | `POST /api/v1.2/getjwt` |
| `addContact` | `addContact` | `POST /api/v1.2/customer/addcontact` |
| `timezone` | `getTimezones` | `POST /api/v1.2/getTimezone` |
| `contactsList` | `listContacts` | `POST /api/v1.2/customer/contacts` |
| `editContact` | `editContact` | `POST /api/v1.2/customer/editcontact` |
| `scheduleMeeting` | `scheduleMeeting` | `POST /api/v1.2/meeting/schedulemeeting` |
| `upcomingMeetings` | `upcomingMeetings` | `POST /api/v1.2/meeting/upcomingmeetings` |
| `archiveMeeting` | `archiveMeeting` | `POST /api/v1.2/meeting/archivemeeting` |
| `missedMeetings` | `missedMeetings` | `POST /api/v1.2/meeting/missedmeetings` |
| `completedMeetings` | `completedMeetings` | `POST /api/v1.2/meeting/completedmeetings` |
| `editMeeting` | `editMeeting` | `POST /api/v1.2/meeting/editmeeting` |
| `viewMeeting` | `viewMeeting` | `POST /api/v1.2/meeting/viewmeeting` |
| `recordingsList` | `listRecordings` | `POST /api/v1.2/customer/videorecordinglist` |
| — (new) | `forgotPassword` | `POST /api/v1.2/forgotpassword` |

### Modules

This library exposes two components with similar properties, intended for different use-cases.

#### MeetHourMeeting (Join Meeting Component)

To be used with custom domains as-it-is in React projects:

```js
<MeetHourMeeting domain={YOUR_DOMAIN} roomName={YOUR_ROOM_NAME} apiKey={} apiBaseURL={} jwt={} pcode={} />
```

##### Properties specific to the `MeetHourMeeting` component

###### `domain`

Optional. Field used to retrieve the external_api.js file that initializes the IFrame. If omitted, defaults to `meethour.io`.

###### `roomName` (Meeting ID)

Required. String used when joining the meeting.


###### `apiKey`

Required. You will get apiKey from Developers page of Meet Hour Dashboard (https://portal.meethour.io).

###### `jwt`

Optional. Pass JWT if Moderator is trying to join the call.

###### `pcode`

Optional. Encrypted passcode of Meet Hour Meeting.

###### `apiBaseURL`

Optional. api.meethour.io as your default value.

###### `release`

Optional. The External API release to load, for example `v2.4.6`. If omitted, the SDK loads the release it was tested with.

###### `getIFrameRef`

Optional. Callback that receives the meeting's `<iframe>` element once it is created, for more control (e.g. styling).

```js
<MeetHourMeeting
    ...
    getIFrameRef = { iframe => { iframe.style.height = '700px'; } }
/>
```

From 2.1.0 this receives the iframe itself. Before 2.1.0 it received the wrapper `<div>`; to keep that, use `getParentNodeRef`.

###### `getParentNodeRef`

Optional. Callback that receives the wrapper `<div>` that holds the iframe.

```js
<MeetHourMeeting
    ...
    getParentNodeRef = { parentNode => { parentNode.style.height = '700px'; } }
/>
```

###### `onApiReady`

Optional. Callback triggered when the external API is loaded to expose it for events and commands.

```js
<MeetHourMeeting
    ...
    onApiReady = { externalApi => console.log('Meet Hour External API', externalApi) }
/>
```

###### `onReadyToClose`

Optional. Callback triggered when the meeting is ready to be closed.

```js
<MeetHourMeeting
    ...
    onReadyToClose = { () => console.log('Meet Hour is ready to be closed') }
/>
```

###### `configOverwrite`

Optional. Object used for options overrides.

###### `interfaceConfigOverwrite`

Optional. Object used for more options overrides.


###### `userInfo`

Optional. Details about the participant that started the meeting.

###### `spinner`

Optional. Custom loading view while the IFrame is loading.

###### `themeMode` / `disableThemeMode`

Default colour scheme of the conference (`'light' | 'dark' | 'system'`) and whether the participant may switch it.
Sent as interface config `DEFAULT_THEME_MODE` / `DISABLE_THEME_MODE` together with `applyMeetingSettings: true`,
which the conference needs to honour them.

###### `jwt` for webinars

To join a webinar with a role, mint a token on your backend with
`client.webinars.webinarToken({ room, role: 'panelist' })` (roles: moderator, panelist, presenter, participant, visitor)
and pass its `jwt` to the component.

###### `eventHandlers`, `onVideoConferenceJoined`, `onVideoConferenceLeft`

Handlers for external API events, e.g. `eventHandlers={{ participantJoined: e => ..., recordingStatusChanged: e => ... }}`.
All event names are exported as `MEETHOUR_EVENTS` / `MeetHourEventName`; command names as `MeetHourCommandName`.

###### `width`, `height`, `e2eeKey`, `credentialless`

Iframe size (number = px or a CSS size, default `100%`), the experimental end-to-end encryption key, and whether the
iframe is created as credentialless.

##### Lifecycle and prop changes

- The meeting is created once the External API script has loaded, and it is disposed (the iframe is removed and its listeners dropped) when the component unmounts.
- When `domain`, `roomName`, `apiKey`, `jwt`, `pcode` or `release` change, the current meeting is disposed and a new one is created with the new values.
- `configOverwrite`, `interfaceConfigOverwrite`, `themeMode`, `disableThemeMode`, `userInfo`, `devices`, `invitees`, `width`, `height`, `e2eeKey`, `credentialless` and `eventHandlers` are read when the meeting is created. To apply new values for them, give the component a new React `key`, which mounts it again:

```js
<MeetHourMeeting
    key={`${roomName}-${displayName}`}
    roomName={roomName}
    userInfo={{ displayName, email }}
    ...
/>
```

- Changing `onApiReady`, `onReadyToClose`, `onVideoConferenceJoined`, `onVideoConferenceLeft`, `getIFrameRef` or `getParentNodeRef` does not recreate the meeting; the latest `onReadyToClose`, `onVideoConferenceJoined` and `onVideoConferenceLeft` are the ones called.

## Example

Install and run the React example project from here - https://github.com/v-empower/MeetHour-Web-MobileSDKs/tree/master/Web/Javascript/React

It covers every page of the v1.2 API with this SDK (`MeetHourClient` for the API calls, `<MeetHourMeeting>` on the
Join page), using the Node.js example as its token backend:

![React example: Home page, connected, with upcoming meetings](https://raw.githubusercontent.com/v-empower/meet-hour-react-web-sdk/master/screenshot.png)

# Library & SDK

1. Android Maven - https://repo.meethour.io/maven/releases/
2. iOS Cocoapods - https://cocoapods.org/pods/MeetHourSDK
3. React Native NPM - https://www.npmjs.com/package/react-native-meet-hour-sdk
4. Flutter Pub Dev - https://pub.dev/packages/meet_hour
