import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Link,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';

import { queryClient } from '../@config/queryClient';
import { sessionQuery } from '../modules/auth/auth.api';
import { AuthPage } from '../modules/auth/AuthPage';
import { ChatLayout } from '../modules/chat/ChatLayout';
import { ChatPage } from '../modules/chat/ChatPage';

const root = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: Outlet,
  errorComponent: () => (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Support is temporarily unavailable</h1>
        <p>Try signing in again in a moment.</p>
        <Link className="text-link" to="/login">
          Back to sign in
        </Link>
      </section>
    </main>
  ),
});

const home = createRoute({
  getParentRoute: () => root,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/chat' });
  },
});

const login = createRoute({
  getParentRoute: () => root,
  path: '/login',
  component: () => <AuthPage mode="login" />,
});

const signup = createRoute({
  getParentRoute: () => root,
  path: '/signup',
  component: () => <AuthPage mode="signup" />,
});

const protectedRoute = createRoute({
  getParentRoute: () => root,
  id: 'protected',
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.query(sessionQuery);
    if (!account) {
      throw redirect({ to: '/login' });
    }
    return { account };
  },
  component: () => <ChatLayout account={protectedRoute.useRouteContext().account} />,
});

const newChat = createRoute({
  getParentRoute: () => protectedRoute,
  path: '/chat',
  component: () => <ChatPage />,
});

const conversation = createRoute({
  getParentRoute: () => protectedRoute,
  path: '/chat/$id',
  component: () => {
    const { id } = conversation.useParams();
    return <ChatPage key={id} conversationId={id} />;
  },
});

export const router = createRouter({
  routeTree: root.addChildren([
    home,
    login,
    signup,
    protectedRoute.addChildren([newChat, conversation]),
  ]),
  context: { queryClient },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
