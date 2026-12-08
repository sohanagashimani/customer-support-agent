export const MAX_MESSAGE_LENGTH = 2000;
export const CHAT_QUERY_KEY = ['chat'] as const;
export const CHAT_STREAM_CONTENT_TYPE = 'application/x-ndjson';
export const TRANSCRIPT_STALE_TIME_MS = 15_000;
export const REPLY_UNAVAILABLE_MESSAGE =
  'We couldn’t send a reply right now. Please try again in a moment.';
export const SUPPORT_TOPICS = [
  { id: 'returns', title: 'Returns', question: 'What is your return policy?' },
  { id: 'shipping', title: 'Shipping', question: 'How long does shipping take?' },
  { id: 'refunds', title: 'Refunds', question: 'When will I get my refund?' },
  { id: 'tracking', title: 'Tracking', question: 'Where can I find my tracking link?' },
  {
    id: 'cancellations',
    title: 'Cancellations',
    question: 'Can I cancel before my order ships?',
  },
  {
    id: 'order-issues',
    title: 'Order issues',
    question: 'What if something arrived damaged or missing?',
  },
] as const;
