import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';

import { Brand } from '../../@components/Brand';
import { Button } from '../../@components/ui/Button';
import { STORE_DESCRIPTION, STORE_NAME } from '../../@constants/app.constants';
import {
  MAX_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSWORD_MISMATCH_MESSAGE,
} from '../../@constants/auth.constants';
import {
  authenticate,
  sessionQuery,
  type AuthMode,
  type Credentials,
  type SignupCredentials,
} from './auth.api';
import { PasswordInput } from './PasswordInput';

export const AuthPage = ({ mode }: { mode: AuthMode }) => {
  const signup = mode === 'signup';
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useMutation({
    mutationFn: (credentials: Credentials | SignupCredentials) =>
      authenticate(mode, credentials),
    onSuccess: async account => {
      await queryClient.cancelQueries();
      queryClient.removeQueries();
      queryClient.setQueryData(sessionQuery.queryKey, account);
      await navigate({ to: '/chat', replace: true });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const credentials = {
      email: String(fields.get('email')).trim(),
      password: String(fields.get('password')),
    };
    if (!signup) {
      form.mutate(credentials);
      return;
    }
    const confirmPassword = String(fields.get('confirmPassword'));
    if (credentials.password !== confirmPassword) {
      form.reset();
      setPasswordMismatch(true);
      return;
    }
    setPasswordMismatch(false);
    form.mutate({
      ...credentials,
      name: String(fields.get('name')).trim(),
      confirmPassword,
    });
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Brand />
        <div className="auth-heading">
          <h1>{signup ? 'Create your account' : 'Sign in to support'}</h1>
          <p>
            {STORE_DESCRIPTION} Sign in to ask about store policies and revisit your
            chats.
          </p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {signup && (
            <label className="field">
              Name
              <input
                name="name"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                required
              />
            </label>
          )}
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <div className="field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              name="password"
              visibilityLabel="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={MIN_PASSWORD_LENGTH}
              aria-describedby={signup ? 'password-hint' : undefined}
              onChange={() => setPasswordMismatch(false)}
              required
            />
            {signup && (
              <small id="password-hint">At least {MIN_PASSWORD_LENGTH} characters.</small>
            )}
          </div>
          {signup && (
            <div className="field">
              <label htmlFor="confirm-password">Confirm password</label>
              <PasswordInput
                id="confirm-password"
                name="confirmPassword"
                visibilityLabel="confirmation password"
                autoComplete="new-password"
                aria-invalid={passwordMismatch}
                aria-describedby={passwordMismatch ? 'confirm-password-error' : undefined}
                onChange={() => setPasswordMismatch(false)}
                required
              />
              {passwordMismatch && (
                <p id="confirm-password-error" className="error" role="alert">
                  {PASSWORD_MISMATCH_MESSAGE}
                </p>
              )}
            </div>
          )}
          {form.error && (
            <p className="error" role="alert">
              {form.error.message}
            </p>
          )}
          <Button type="submit" disabled={form.isPending}>
            {form.isPending ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
          </Button>
        </form>
        <p className="auth-switch">
          {signup ? 'Already have an account? ' : `New to ${STORE_NAME}? `}
          <Link className="text-link" to={signup ? '/login' : '/signup'}>
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
};
