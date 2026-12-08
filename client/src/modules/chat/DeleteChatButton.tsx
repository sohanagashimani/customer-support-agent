import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useMutation } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '../../@components/ui/Button';
import { deleteConversation, type ConversationSummary } from './chat.api';

type Props = {
  conversation: ConversationSummary;
  onDeleted: (id: string) => Promise<void>;
};

export const DeleteChatButton = ({ conversation, onDeleted }: Props) => {
  const [open, setOpen] = useState(false);
  const removal = useMutation({
    mutationFn: () => deleteConversation(conversation._id),
    onSuccess: async () => {
      setOpen(false);
      await onDeleted(conversation._id);
    },
  });

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={next => {
        if (removal.isPending) {
          return;
        }
        removal.reset();
        setOpen(next);
      }}
    >
      <AlertDialog.Trigger asChild>
        <Button
          variant="ghost"
          className="icon-button delete-chat"
          aria-label={`Delete chat: ${conversation.title}`}
        >
          <Trash2 size={16} aria-hidden="true" />
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dialog-overlay" />
        <AlertDialog.Content className="delete-dialog">
          <AlertDialog.Title>Delete this chat?</AlertDialog.Title>
          <AlertDialog.Description>
            “{conversation.title}” and its messages will be permanently deleted.
          </AlertDialog.Description>
          {removal.error && (
            <p role="alert" className="error">
              {removal.error.message}
            </p>
          )}
          <div className="dialog-actions">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" disabled={removal.isPending}>
                Cancel
              </Button>
            </AlertDialog.Cancel>
            <Button
              className="button--destructive"
              disabled={removal.isPending}
              onClick={() => removal.mutate()}
            >
              {removal.isPending ? 'Deleting…' : 'Delete chat'}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
