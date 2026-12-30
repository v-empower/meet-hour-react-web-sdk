// Server-safe entry: `import { MeetHourClient, verifySignature } from 'meet-hour-react-web-sdk/server'`.
// No React or DOM imports, so it runs in Node / Express / serverless functions.
export * from './services/apiServices';
export { MeetHourApiError, MeetHourNetworkError, MeetHourValidationError } from './services/errors';
export { ENDPOINTS, MODULE_METHODS } from './services/endpoints';
export type { EndpointDefinition, EndpointName, ModuleName } from './services/endpoints';
export type { MeetHourClientOptions } from './services/core';
export * from './types/requests';
export { parseEvent, verifySignature } from './server/webhooks';
export type { MeetHourWebhookEvent, MeetHourWebhookEventType } from './server/webhooks';
