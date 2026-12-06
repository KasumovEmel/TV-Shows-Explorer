import { randomUUID } from 'node:crypto';

import { ApiFailure } from '../errors';
import { createSessionToken, hashSessionToken } from '../lib/sessionToken';
import { sessionLifetimeSeconds } from './session';
import type { Clock } from '../types';
import type {
  FavoriteKey,
  FavoriteSnapshot,
  FavoriteStorage,
  FavoritesStoreOptions,
  SessionIdentity,
  SessionStorage,
} from './types';


export class FavoritesStore {
  private sessions: SessionStorage;
  private shows: FavoriteStorage;
  private now: Clock;

  constructor({ storage = {}, sessions = {}, now = Date.now }: FavoritesStoreOptions = {}) {
    this.shows = storage;
    this.sessions = sessions;
    this.now = now;
  }

  ready() {
    return Object.isExtensible(this.sessions) && Object.isExtensible(this.shows);
  }

  prune() {
    const time = this.now();
    for (const [id, session] of Object.entries(this.sessions)) {
      if (session.expires <= time) {
        delete this.sessions[id];
      }
    }
  }

  login(email: string) {
    const token = createSessionToken();
    const analyticsScope = randomUUID();
    this.sessions[hashSessionToken(token)] = {
      email,
      analyticsScope,
      expires: this.now() + sessionLifetimeSeconds * 1000,
    };

    return { token, analyticsScope };
  }

  logout(token: string) {
    const session = this.session(token);
    delete this.sessions[hashSessionToken(token)];

    return session?.email ?? null;
  }

  session(token: string): SessionIdentity | null {
    const session = this.sessions[hashSessionToken(token)];
    if (!session || session.expires <= this.now()) {
      return null;
    }

    return { email: session.email, analyticsScope: session.analyticsScope };
  }

  requireEmail(token: string) {
    const email = this.session(token)?.email;
    if (!email) {
      throw new ApiFailure({ status: 401, code: 'unauthorized', message: 'Login required' });
    }

    return email;
  }

  list(session: string) {
    return structuredClone(this.shows[this.requireEmail(session)] ?? []);
  }

  count(session: string) {
    return this.shows[this.requireEmail(session)]?.length ?? 0;
  }

  has({ session, id }: FavoriteKey) {
    return this.shows[this.requireEmail(session)]?.some((show) => show.id === id) ?? false;
  }

  insert({ session, show }: FavoriteSnapshot) {
    const email = this.requireEmail(session);
    const items = (this.shows[email] ??= []);
    if (items.some((item) => item.id === show.id)) {
      return null;
    }
    items.unshift(structuredClone(show));

    return email;
  }

  remove({ session, id }: FavoriteKey) {
    const email = this.requireEmail(session);
    const before = this.shows[email] ?? [];
    const remaining = before.filter((show) => show.id !== id);
    const isRemoved = before.length !== remaining.length;
    if (isRemoved) {
      this.shows[email] = remaining;
    }

    return { items: structuredClone(remaining), removedBy: isRemoved ? email : null };
  }
}
