import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { UiKitPreview } from '../UiKitPreview';
import { App } from '~/App';
import { useNotify } from '~/features/notifications';
import { initializeI18n } from '~/lib/localization';
import type { NotificationEvent } from '~/features/notifications';


function FixtureEvents() {
  const notify = useNotify();

  useEffect(() => {
    const receive = (event: Event) => notify((event as CustomEvent<NotificationEvent>).detail);

    window.addEventListener('fixture:notify', receive);

    return () => window.removeEventListener('fixture:notify', receive);
  }, [notify]);

  if (sessionStorage.getItem('fixture:fail')) {
    throw new Error('Fixture render failure');
  }

  return null;
}

async function startFixture() {
  const root = document.getElementById('root')!;
  await initializeI18n();
  const client = createRoot(root);
  if (new URLSearchParams(location.search).has('ui-kit')) {
    client.render(<UiKitPreview />);

    return;
  }
  client.render(
    <App>
      <FixtureEvents />
    </App>,
  );
}

void startFixture();
