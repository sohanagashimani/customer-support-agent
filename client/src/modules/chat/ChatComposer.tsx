import { ArrowUp, Square } from 'lucide-react';
import type { FormEvent } from 'react';

import { Button } from '../../@components/ui/Button';
import { MAX_MESSAGE_LENGTH } from '../../@constants/chat.constants';

type Props = {
  draft: string;
  onDraftChange: (draft: string) => void;
  onSend: (message: string) => void;
  onStop: () => void;
  pending: boolean;
  disabled: boolean;
  error?: string;
};

export const ChatComposer = ({
  draft,
  onDraftChange,
  onSend,
  onStop,
  pending,
  disabled,
  error,
}: Props) => {
  const canSend = Boolean(draft.trim()) && !pending && !disabled;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) {
      onSend(draft.trim());
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <label className="sr-only" htmlFor="message">
        Your message
      </label>
      <div className="composer-input">
        <textarea
          id="message"
          value={draft}
          placeholder="Ask a question…"
          onChange={event => onDraftChange(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={2}
          disabled={disabled || pending}
          onKeyDown={event => {
            if (
              event.key !== 'Enter' ||
              event.shiftKey ||
              event.nativeEvent.isComposing
            ) {
              return;
            }
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
        />
        {pending ? (
          <Button
            className="icon-button"
            variant="outline"
            aria-label="Stop generating"
            onClick={onStop}
          >
            <Square size={17} aria-hidden="true" />
          </Button>
        ) : (
          <Button
            className="icon-button"
            type="submit"
            aria-label="Send message"
            disabled={!canSend}
          >
            <ArrowUp size={20} aria-hidden="true" />
          </Button>
        )}
      </div>
      <p className="composer-hint">Shift + Enter for a new line</p>
    </form>
  );
};
