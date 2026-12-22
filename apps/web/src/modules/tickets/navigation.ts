export const upcomingShowsPath = '/tickets/upcoming';
export const buyTicketRoute = '/tickets/buy/:showId';

export function buyTicketPath(showId: string) {
  return '/tickets/buy/' + encodeURIComponent(showId);
}

export function ticketLoginPath(destination: string) {
  return '/login?' + new URLSearchParams({ next: destination });
}

export function readTicketReturnPath(search: string) {
  const destination = new URLSearchParams(search).get('next');
  if (
    destination === upcomingShowsPath ||
    (destination && /^\/tickets\/buy\/[1-9][0-9]*$/.test(destination))
  ) {
    return destination;
  }

  return '/';
}
