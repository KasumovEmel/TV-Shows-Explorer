import { useCallback, useEffect, useRef, useState } from 'react';

import { useLocation } from 'wouter';

import * as api from '~/api/generated/catalog';
import { useRequestError } from '~/features/notifications';
import { runAbortableRequest, useAbortScope } from '~/lib/abortableRequest';
import { getHttpFailure } from '~/lib/http';
import type { SessionIdentity, UserSession } from '../../types';
import type { AbortRequest } from '~/lib/abortableRequest';
import type { PageNavigationOptions } from '~/lib/navigation';


export function useAuth(returnAfterLogin = '/') {
  const [, navigate] = useLocation();
  const [session, setSession] = useState<UserSession | null>();
  const [analyticsScope, setAnalyticsScope] = useState<SessionIdentity['analyticsScope']>();
  const [isPending, setIsPending] = useState(false);
  const abortOperation = useRef<AbortRequest | null>(null);
  const { renew, abort } = useAbortScope();
  const onError = useRequestError();

  const accept = useCallback(
    ({ email, analyticsScope }: SessionIdentity) => {
      setAnalyticsScope(analyticsScope);
      if (email) {
        setSession({ email, signal: renew() });
      } else {
        abort();
        setSession(null);
      }
    },
    [renew, abort],
  );

  useEffect(() => {
    abortOperation.current = runAbortableRequest({
      run: (signal) => api.getSession({ signal }),
      onSuccess: ({ data }) => accept(data),
      onError: (error) => {
        accept({ email: null, analyticsScope: false });
        onError(error);
      },
    }).abort;

    return () => abortOperation.current?.();
  }, [accept, onError]);

  function change(email?: string) {
    if (isPending) {
      return;
    }
    abortOperation.current?.();
    if (analyticsScope === undefined) {
      setAnalyticsScope(false);
    }
    setIsPending(true);
    abortOperation.current = runAbortableRequest({
      run: async (signal) => {
        if (email !== undefined) {
          return await api.login({ email }, { signal });
        }
        await api.logout({ signal });

        return { email: null, analyticsScope: null };
      },
      onSuccess: ({ data, signal }) => {
        const options: PageNavigationOptions = {
          replace: true,
          beforeNavigate: () => {
            if (signal.aborted) {
              return false;
            }
            accept(data);
            setIsPending(false);

            return true;
          },
        };
        navigate(email === undefined ? '/' : returnAfterLogin, options);
      },
      onError: (error) => {
        onError(error);
        setIsPending(false);
      },
    }).abort;
  }

  const onSessionError = useCallback(
    (error: unknown) => {
      if (getHttpFailure(error)?.status === 401) {
        accept({ email: null, analyticsScope: null });
      } else {
        onError(error);
      }
    },
    [accept, onError],
  );

  return {
    session,
    analyticsScope,
    isPending,
    login: (email: string) => change(email),
    logout: () => change(),
    onSessionError,
  };
}
