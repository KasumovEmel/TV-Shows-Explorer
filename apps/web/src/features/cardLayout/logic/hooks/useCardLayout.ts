import { useContext } from 'react';

import { CardLayoutContext } from '../../context';


export function useCardLayout() {
  const settings = useContext(CardLayoutContext);
  if (!settings) {
    throw new Error('Missing card layout provider');
  }

  return settings;
}
