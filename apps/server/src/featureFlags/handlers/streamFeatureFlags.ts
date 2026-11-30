import type { StreamFeatureFlagsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';
import type { StopFlagSubscription } from '../types';


export function streamFeatureFlags(c: StreamFeatureFlagsContext<ServerEnv>) {
  c.header('Content-Type', 'text/event-stream');
  c.header('Cache-Control', 'no-cache, no-transform');
  c.header('X-Accel-Buffering', 'no');
  if (c.req.method === 'HEAD') {
    return c.body(null);
  }
  const encoder = new TextEncoder();
  let dispose: StopFlagSubscription;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const unsubscribe = c.var.featureFlags.subscribe((snapshot) => {
        controller.enqueue(encoder.encode('data: ' + JSON.stringify(snapshot) + '\n\n'));
      });
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(': keep-alive\n\n'));
      }, 20_000);
      dispose = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };
    },
    cancel() {
      dispose();
    },
  });

  return c.body(body);
}
