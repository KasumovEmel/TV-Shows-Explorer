export type IconName =
  | 'more'
  | 'logout'
  | 'heart'
  | 'ticket'
  | 'trash'
  | 'arrowLeft'
  | 'restore'
  | 'close'
  | 'search'
  | 'error'
  | 'warning'
  | 'success'
  | 'info'
  | 'sun'
  | 'sunMoon'
  | 'moon';

interface IconProps {
  name: IconName;
  size?: number;
}

const paths: Record<IconName, string> = {
  more: 'M5.8 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Zm7 0a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Zm7 0a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Z',
  logout: 'M10 4H5v16h5m4-13 5 5-5 5m-5-5h10',
  heart:
    'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  ticket:
    'M5 5.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v.5M4 7.5h16a2 2 0 0 1 2 2V12a2 2 0 0 0 0 4v2.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V16a2 2 0 0 0 0-4V9.5a2 2 0 0 1 2-2ZM15 10.5V12m0 4v1.5',
  arrowLeft: 'M20 12H4m0 0 6 6m-6-6 6-6',
  trash: 'M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
  moon: 'M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z',
  sunMoon:
    'M8 5.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0ZM5.6 1v1m0 7.2v1M1 5.6h1m7.2 0h1M2.3 2.3l.7.7m5.2 5.2.7.7M8.9 2.3l-.7.7M3 8.2l-.7.7 ' +
    'M18 6 6 18 ' +
    'M23 18.8a4.6 4.6 0 0 1-4.5-4.5 4.5 4.5 0 1 0 4.5 4.5Z',
  restore: 'M4 10a8 8 0 1 1 0 6m0-13v7h7',
  close: 'M7 7l10 10M17 7 7 17',
  search: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  error: 'M8 2h8l6 6v8l-6 6H8l-6-6V8ZM12 7v6m0 4v.1',
  warning: 'M12 2 1.5 21h21ZM12 8v6m0 3v.2',
  success: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-15 0 3.5 3.5 6.5-7',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.15',
};

export function Icon({ name, size = 24 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
