import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, Outlet, useNavigate, useRouter } from '@tanstack/react-router';
import { LogOut, MessageSquare, Plus } from 'lucide-react';

import { Brand } from '../../@components/Brand';
import { Button } from '../../@components/ui/Button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../@components/ui/Tooltip';
import { sessionQuery, signOut, type Account } from '../auth/auth.api';
import { conversationQuery, historyQuery } from './chat.api';
import { DeleteChatButton } from './DeleteChatButton';

export const ChatLayout = ({ account }: { account: Account }) => {
  const history = useQuery(historyQuery);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const accountLabel = account.name || account.email;
  const logout = useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.removeQueries();
      queryClient.setQueryData(sessionQuery.queryKey, null);
      await navigate({ to: '/login', replace: true });
    },
  });

  const onChatDeleted = async (id: string) => {
    const transcriptKey = conversationQuery(id).queryKey;
    await Promise.all([
      queryClient.cancelQueries({ queryKey: historyQuery.queryKey }),
      queryClient.cancelQueries({ queryKey: transcriptKey }),
    ]);
    queryClient.setQueryData(historyQuery.queryKey, chats =>
      chats?.filter(chat => chat._id !== id),
    );
    if (router.state.location.pathname === `/chat/${id}`) {
      await navigate({ to: '/chat', replace: true });
    }
    queryClient.removeQueries({ queryKey: transcriptKey, exact: true });
    void queryClient.invalidateQueries({ queryKey: historyQuery.queryKey });
  };

  return (
    <TooltipProvider>
      <div className="workspace">
        <aside className="sidebar">
          <div className="sidebar-top">
            <Brand />
            <Link className="new-chat" to="/chat" activeOptions={{ exact: true }}>
              <Plus size={18} aria-hidden="true" /> New chat
            </Link>
          </div>
          <nav className="history" aria-label="Conversation history">
            <h2>Recent chats</h2>
            {history.isPending && <p role="status">Loading conversations…</p>}
            {history.error && (
              <div role="alert">
                <p>{history.error.message}</p>
                <Button variant="ghost" onClick={() => void history.refetch()}>
                  Try again
                </Button>
              </div>
            )}
            {history.data?.length === 0 && <p>No conversations yet.</p>}
            {history.data?.map(item => (
              <div className="history-row" key={item._id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      className="history-link"
                      to="/chat/$id"
                      params={{ id: item._id }}
                    >
                      <MessageSquare size={16} aria-hidden="true" />
                      <span>{item.title}</span>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
                <DeleteChatButton conversation={item} onDeleted={onChatDeleted} />
              </div>
            ))}
          </nav>
          <footer className="sidebar-footer">
            <span className="account-avatar" aria-hidden="true">
              {accountLabel[0].toUpperCase()}
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="account-email" tabIndex={0}>
                  {accountLabel}
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {accountLabel}
                {account.name && <div>{account.email}</div>}
              </TooltipContent>
            </Tooltip>
            <Button
              variant="ghost"
              className="sign-out"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut size={17} aria-hidden="true" />
              Sign out
            </Button>
            {logout.error && (
              <p className="error" role="alert">
                {logout.error.message}
              </p>
            )}
          </footer>
        </aside>
        <Outlet />
      </div>
    </TooltipProvider>
  );
};
