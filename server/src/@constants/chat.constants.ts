export const MAX_CONVERSATION_MESSAGES = 200;
export const MAX_CONVERSATION_TITLE_LENGTH = 64;
export const MAX_HISTORY_RESULTS = 100;
export const MAX_MESSAGE_LENGTH = 2000;
export const CONVERSATION_ID_PATTERN = /^[a-f0-9]{24}$/i;
export const MESSAGE_ROLES = ['user', 'assistant'] as const;
export const CHAT_STREAM_CONTENT_TYPE = 'application/x-ndjson';
export const REPLY_UNAVAILABLE_MESSAGE =
  'We couldn’t send a reply right now. Please try again in a moment.';
