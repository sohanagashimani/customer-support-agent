import { ArrowUpRight, MessageSquareText } from 'lucide-react';

import { Button } from '../../@components/ui/Button';
import { STORE_DESCRIPTION, STORE_NAME } from '../../@constants/app.constants';
import { SUPPORT_TOPICS } from '../../@constants/chat.constants';

export const ChatWelcome = ({ onChoose }: { onChoose: (question: string) => void }) => (
  <div className="welcome">
    <span className="welcome-mark">
      <MessageSquareText size={27} aria-hidden="true" />
    </span>
    <h2>{STORE_NAME} Support</h2>
    <p>{STORE_DESCRIPTION}</p>
    <p>Choose an example or ask your own question about our order policies.</p>
    <div className="topics" role="group" aria-label="Example support questions">
      {SUPPORT_TOPICS.map(({ id, title, question }) => (
        <Button
          className="topic"
          variant="outline"
          key={id}
          onClick={() => onChoose(question)}
        >
          <span>
            <strong>{title}</strong>
            <small>{question}</small>
          </span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Button>
      ))}
    </div>
    <p className="support-scope">
      For a live order update or a change to your order, contact store support.
    </p>
  </div>
);
