import type { ReportQueryOptions } from './logic/types/ReportQuery';


export interface ReportChartProps extends ReportQueryOptions {
  edit?: () => void;
}
