import { usePresenter } from './usePresenter';
import { AnimatedCount } from '~/ui-kit/AnimatedCount';
import { Button } from '~/ui-kit/Button';
import { Icon } from '~/ui-kit/Icon';

import styles from './styles.module.css';


export function UiKitPreview() {
  const {
    icons,
    count,
    isSelected,
    increment,
    reset,
    toggle,
    all,
    resetLabel,
    results,
    countLabel,
  } = usePresenter();

  return (
    <main className={styles.page}>
      <h1>Season One · UI Kit</h1>
      <section>
        <h2>Button · AnimatedCount</h2>
        <div className={styles.controls}>
          <Button icon="heart" onClick={increment}>
            +1
          </Button>
          <output aria-label={countLabel}>
            <AnimatedCount value={count} />
          </output>
          <Button variant="framedIcon" aria-label={resetLabel} icon="restore" onClick={reset} />
          <Button variant="chip" aria-pressed={isSelected} onClick={toggle}>
            {all}
          </Button>
          <Button disabled>{results}</Button>
          <Button variant="icon" aria-label="Icon" icon="search" href="#icons" />
        </div>
      </section>
      <section id="icons">
        <h2>Icon</h2>
        <ul className={styles.icons}>
          {icons.map((name) => (
            <li key={name}>
              <Icon name={name} />
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
