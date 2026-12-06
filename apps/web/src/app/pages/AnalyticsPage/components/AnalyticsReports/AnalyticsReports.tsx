import { ReportChart } from './components/ReportChart';
import { usePresenter } from './usePresenter';
import { Button } from '@components/Button';
import type { AnalyticsReportsProps } from './types';

import styles from './styles.module.css';


export function AnalyticsReports(props: AnalyticsReportsProps) {
  const {
    presets,
    preview,
    fields,
    custom,
    today,
    savedReports,
    labels,
    build,
    save,
    isBuildDisabled,
    isSaveDisabled,
  } = usePresenter(props);
  const access = { signal: props.signal, onSessionError: props.onSessionError };

  return (
    <div className={styles.reports}>
      <section aria-labelledby="ready-reports">
        <h2 id="ready-reports">{labels.ready}</h2>
        <p className={styles.note}>{labels.coverage}</p>
        <div className={styles.presets}>
          {presets.map(({ query, edit }) => (
            <ReportChart key={query.metric} {...access} query={query} edit={edit} />
          ))}
        </div>
      </section>
      <section aria-labelledby="report-builder">
        <h2 id="report-builder" tabIndex={-1}>
          {labels.builder}
        </h2>
        <div className={styles.builder}>
          <form className={styles.settings} onSubmit={build} aria-labelledby="report-builder">
            {savedReports.options.length > 0 && (
              <div className={styles.field}>
                <label htmlFor="saved-report">{labels.saved}</label>
                <div className={styles.selectControl}>
                  <select
                    id="saved-report"
                    value={savedReports.selection}
                    onChange={savedReports.open}
                  >
                    <option value="">{labels.pick}</option>
                    {savedReports.options.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            <div className={styles.fields}>
              {fields.map(({ id, label, value, options, onChange }) => (
                <div key={id} className={id === 'report-detail' ? styles.wideField : styles.field}>
                  <label htmlFor={id}>{label}</label>
                  <div className={styles.selectControl}>
                    <select id={id} value={value} onChange={onChange}>
                      {options.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              {custom.map(({ id, label, value, change }) => (
                <label key={id} className={styles.field} htmlFor={id}>
                  {label}
                  <input
                    id={id}
                    type="date"
                    max={today}
                    value={value}
                    onChange={(event) => change(event.currentTarget.value)}
                  />
                </label>
              ))}
            </div>
            {labels.dates && <p className={styles.note}>{labels.dates}</p>}
            <Button className={styles.build} type="submit" disabled={isBuildDisabled}>
              {labels.build}
            </Button>
            <div className={styles.save}>
              <label className={styles.field}>
                {labels.name}
                <input
                  type="text"
                  maxLength={80}
                  value={savedReports.name}
                  onChange={savedReports.rename}
                />
              </label>
              <Button variant="chip" onClick={save} disabled={isSaveDisabled}>
                {labels.save}
              </Button>
            </div>
            <p className={styles.note}>{labels.savedLocally}</p>
            {labels.memory && <p role="alert">{labels.memory}</p>}
            {labels.status && (
              <p className={styles.success} role="status">
                {labels.status}
              </p>
            )}
          </form>
          <ReportChart {...access} query={preview} />
        </div>
      </section>
    </div>
  );
}
