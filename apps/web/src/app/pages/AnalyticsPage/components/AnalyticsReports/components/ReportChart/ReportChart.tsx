import { usePresenter } from './usePresenter';
import { Button } from '@components/Button';
import type { ReportChartProps } from './types';

import styles from './styles.module.css';


export function ReportChart(props: ReportChartProps) {
  const chart = usePresenter(props);
  const { labels, chartRange, rows, isDaily, isDuration } = chart;

  return (
    <article className={styles.card} aria-labelledby={chart.headingId} aria-busy={chart.isLoading}>
      <div className={styles.heading}>
        <h3 id={chart.headingId}>{chart.title}</h3>
        <p>{chart.context}</p>
      </div>
      {chart.isLoading && (
        <p className={styles.state} role="status">
          {labels.loading}
        </p>
      )}
      {chart.isFailed && (
        <div className={styles.state} role="alert">
          <p>{labels.failed}</p>
          <Button variant="chip" onClick={chart.retry}>
            {labels.retry}
          </Button>
        </div>
      )}
      {chart.isEmpty && <p className={styles.state}>{labels.empty}</p>}
      {chart.hasValues && (
        <>
          <p className={styles.total}>{chart.total}</p>
          {chart.legend && <p className={styles.legend}>{chart.legend}</p>}
          {chart.partialLabel && <p className={styles.legend}>{chart.partialLabel}</p>}
          {isDaily ? (
            <div className={styles.timeline} aria-hidden="true">
              <div className={styles.axis}>
                <span>{chart.high}</span>
                <span>{chart.zero}</span>
              </div>
              <div>
                <svg className={styles.plot} viewBox="0 0 600 120" preserveAspectRatio="none">
                  <line x1="0" x2="600" y1="8" y2="8" />
                  <line x1="0" x2="600" y1="60" y2="60" />
                  <line x1="0" x2="600" y1="112" y2="112" />
                  <path d={chart.path} />
                  {chart.markers.map(
                    (point) => point && <circle key={point.x} cx={point.x} cy={point.y} r="3" />,
                  )}
                </svg>
                <div className={styles.range}>
                  <span>{chartRange[0]}</span>
                  <span>{chartRange[1]}</span>
                </div>
              </div>
            </div>
          ) : (
            <ul className={styles.bars}>
              {rows.map(({ key, label, readable, share }) => (
                <li key={key}>
                  <span>{label}</span>
                  <strong>{readable}</strong>
                  <div className={styles.track} aria-hidden="true">
                    <span style={{ width: `${(share ?? 0) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <details className={styles.values}>
            <summary>{labels.values}</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">{labels.category}</th>
                  <th scope="col">{labels.measure}</th>
                  {isDuration && <th scope="col">{labels.sampleCount}</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ key, label, readable, sampleCount }) => (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    <td>{readable}</td>
                    {isDuration && <td>{sampleCount}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
      {props.edit && (
        <Button variant="chip" aria-label={labels.editTitle} onClick={props.edit}>
          {labels.edit}
        </Button>
      )}
    </article>
  );
}
