import type { ListBoundarySkeletonProps } from './types';

import styles from './styles.module.css';


export function ListBoundarySkeleton({ hint, source }: ListBoundarySkeletonProps) {
  return (
    <>
      <span>
        <span className={styles.placeholder}>{hint}</span>
      </span>
      <span>
        <span className={styles.placeholder}>{source}</span>
      </span>
    </>
  );
}
