import styles from './ListBoundarySkeleton.module.css';


interface ListBoundarySkeletonProps {
  hint: string | null;
  source: string;
}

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
