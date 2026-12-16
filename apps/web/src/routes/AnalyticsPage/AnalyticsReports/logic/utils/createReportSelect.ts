import type { ChangeEvent } from 'react';

import type { ReportSelectField, ReportSelectOptions } from '../types/ReportFields';


export function createReportSelect<T extends string>({
  id,
  label,
  values,
  value,
  describe,
  select,
}: ReportSelectOptions<T>): ReportSelectField {
  return {
    id,
    label,
    value,
    options: values.map((value) => ({ value, label: describe(value) })),
    onChange: (event: ChangeEvent<HTMLSelectElement>) => {
      const option = values.find((value) => value === event.currentTarget.value);
      if (option !== undefined) {
        select(option);
      }
    },
  };
}
