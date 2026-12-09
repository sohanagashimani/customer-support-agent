import { STORE_NAME } from '../../@constants/app.constants';
import type { Message } from './chat.api';

const MESSAGE_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

type Props = Pick<Message, 'role' | 'createdAt'>;

export const ChatMessageHeader = ({ role, createdAt }: Props) => (
  <header className="message-header">
    <strong>{role === 'user' ? 'You' : `${STORE_NAME} Support`}</strong>
    {createdAt && (
      <time className="message-time" dateTime={createdAt}>
        {MESSAGE_TIME_FORMATTER.format(new Date(createdAt))}
      </time>
    )}
  </header>
);
