if (/^\/admin\/analytics\/?$/.test(location.pathname)) {
  const base = document.createElement('base');
  base.href = '/';
  document.head.append(base);
}

try {
  const key = 'tv-shows-explorer.theme';
  const theme = localStorage.getItem(key);
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"][media]').media =
      theme === 'dark' ? 'all' : 'not all';
  } else if (theme !== 'system') {
    localStorage.setItem(key, 'system');
  }
} catch {
  // The loader follows the system theme when storage is unavailable.
}

function showStartupError() {
  const panel = document.getElementById('startup-error');
  if (!panel || !panel.hidden) {
    return;
  }
  let language;
  try {
    language = localStorage.getItem('tv-shows-explorer.language');
  } catch {
    // Storage is optional during startup.
  }
  if (language !== 'ru' && language !== 'en') {
    language = navigator.languages
      .map((tag) => tag.split('-')[0])
      .find((tag) => tag === 'ru' || tag === 'en');
  }
  if (language === 'ru') {
    document.documentElement.lang = 'ru';
    for (const element of panel.querySelectorAll('[data-ru]')) {
      element.textContent = element.dataset.ru;
    }
  }
  document.getElementById('startup-loading').hidden = true;
  panel.hidden = false;
  const retry = panel.querySelector('button');
  retry.addEventListener('click', () => location.reload(), { once: true });
  retry.focus();
}

window.addEventListener('startupfailed', showStartupError);
window.addEventListener(
  'error',
  (event) => {
    if (event.target instanceof HTMLScriptElement && event.target.defer) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showStartupError, { once: true });
      } else {
        showStartupError();
      }
    }
  },
  true,
);
