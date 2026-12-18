import type { ReactNode } from 'react';


export interface ShowCardLayoutProps {
  headingTag?: 'h2' | 'h3';
  action?: ReactNode;
  poster: ReactNode;
  posterUrl?: string;
  isPosterPriority?: boolean;
  onPosterError?: () => void;
  coverText?: string;
  title: ReactNode;
  year: ReactNode;
  rating: ReactNode;
  summary: ReactNode;
  genres: ReactNode;
  purchase?: ReactNode;
}
