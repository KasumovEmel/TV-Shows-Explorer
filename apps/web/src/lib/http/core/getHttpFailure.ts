import { isAxiosError } from 'axios';


export function getHttpFailure(error: unknown) {
  const cause = error instanceof Error ? (error.cause ?? error) : error;
  if (isAxiosError(cause)) {
    return {
      status: cause.response?.status,
      isCanceled: cause.code === 'ERR_CANCELED',
      isNetworkError:
        !cause.response &&
        (cause.code === 'ECONNABORTED' ||
          cause.code === 'ETIMEDOUT' ||
          cause.code === 'ERR_NETWORK'),
    };
  }
}
