import { useCardLayout } from '~/logic/hooks/useCardLayout';

import styles from './styles.module.css';


export function usePresenter(className?: string) {
  const { isPoster } = useCardLayout();

  return { layout: isPoster ? 'poster' : 'classic', listClass: isPoster ? styles.wall : className };
}
