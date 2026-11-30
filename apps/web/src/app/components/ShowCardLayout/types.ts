import type { ReactNode } from 'react';


export interface ShowCardLayoutProps {
  action?: ReactNode;
  poster: ReactNode;
  posterUrl?: string;
  coverText?: string;
  title: ReactNode;
  year: ReactNode;
  rating: ReactNode;
  summary: ReactNode;
  genres: ReactNode;
}
