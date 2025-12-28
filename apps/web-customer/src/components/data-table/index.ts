import {
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { capitalize } from '@/utilities/text';
import { CardTitle } from '../card-title';
import { DataTableActions } from './data-table-actions';
import { DataTableContainer } from './data-table-container';
import { DataTableContent } from './data-table-content';
import { DataTableDateFilter } from './data-table-date-filter';
import { DataTableFilters } from './data-table-filters';
import { DataTablePagination } from './data-table-pagination';
import { DataTableTabs } from './data-table-tabs';
import { DataTableTextInputFilter } from './data-table-text-input-filter';
import { DataTableWrapper } from './data-table-wrapper';
import { useDataTable } from './use-data-table';

export const DataTable = {
  useDataTable,
  Title: CardTitle,
  Container: DataTableContainer,
  Content: DataTableContent,
  Tabs: DataTableTabs,
  Filters: DataTableFilters,
  Actions: DataTableActions,
  Table: DataTableWrapper,
  Pagination: DataTablePagination,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TextInputFilter: DataTableTextInputFilter,
  DateFilter: DataTableDateFilter,
  recordsPerPageLabel: (resource: string) => `${capitalize(resource)} per page`,
  noRecordsText: (resource: string) => `No ${resource} found`,
  paginationText:
    (resource: string) =>
    ({ from, to, totalRecords }: { from: number; to: number; totalRecords: number }) =>
      `Showing ${from} to ${to} of ${totalRecords} ${resource}`,
};

export type { DataTableColumn, DataTableSortStatus } from './data-table-wrapper';
export type { DataTablePaginationProps } from './data-table-pagination';
