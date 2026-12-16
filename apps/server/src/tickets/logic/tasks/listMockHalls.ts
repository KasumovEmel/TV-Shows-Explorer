import type { GetTicketOptions200HallsItem } from '../../../generated/routes.schemas';


const halls = [
  { id: 'aurora', name: 'Aurora', hours: [12, 16, 20], unavailable: ['A2', 'B3'] },
  { id: 'orion', name: 'Orion', hours: [13, 17, 21], unavailable: ['A4', 'C2'] },
];

export function listMockHalls(now = Date.now()): GetTicketOptions200HallsItem[] {
  const date = new Date(now);
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

  return halls.map(({ id, name, hours, unavailable }) => ({
    id,
    name,
    screenings: [0, 1, 2]
      .flatMap((day) => hours.map((hour) => midnight + (day * 24 + hour) * 3_600_000))
      .filter((time) => time > now)
      .map((time) => new Date(time).toISOString()),
    seats: ['A', 'B', 'C'].flatMap((row) =>
      [1, 2, 3, 4].map((number) => {
        const seat = row + number;

        return { id: seat, isAvailable: !unavailable.includes(seat) };
      }),
    ),
  }));
}
