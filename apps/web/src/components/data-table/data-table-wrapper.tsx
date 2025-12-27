import { ReactNode } from 'react';
import {
  PiFunnelBold as FilterIcon,
  PiFunnelFill as FilterIconFilled,
  PiArrowsDownUp as SortIcon,
} from 'react-icons/pi';
import { TbDatabaseOff as NoRecordsIcon } from 'react-icons/tb';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { DataTablePagination } from './data-table-pagination';

export interface DataTableColumn<T> {
  accessor: keyof T | string;
  title: string;
  width?: number;
  noWrap?: boolean;
  sortable?: boolean;
  filtering?: boolean;
  filter?: ReactNode;
  textAlign?: 'left' | 'center' | 'right';
  render?: (record: T) => ReactNode;
}

export interface DataTableSortStatus<T> {
  columnAccessor: keyof T | string;
  direction: 'asc' | 'desc';
}

export interface DataTableWrapperProps<T> {
  columns: DataTableColumn<T>[];
  records: T[];
  fetching?: boolean;
  page: number;
  totalRecords: number;
  recordsPerPage: number;
  recordsPerPageOptions?: number[];
  onPageChange: (page: number) => void;
  onRecordsPerPageChange: (perPage: number) => void;
  sortStatus?: DataTableSortStatus<T>;
  onSortStatusChange?: (status: DataTableSortStatus<T>) => void;
  noRecordsText?: string;
  recordsPerPageLabel?: string;
  paginationText?: (data: { from: number; to: number; totalRecords: number }) => string;
  minHeight?: number;
}

export function DataTableWrapper<T extends Record<string, any>>({
  columns,
  records,
  fetching = false,
  page,
  totalRecords,
  recordsPerPage,
  recordsPerPageOptions = [10, 20, 50],
  onPageChange,
  onRecordsPerPageChange,
  sortStatus,
  onSortStatusChange,
  noRecordsText = 'No records found',
  recordsPerPageLabel = 'Records per page',
  paginationText,
  minHeight,
}: DataTableWrapperProps<T>) {
  const totalPages = Math.ceil(totalRecords / recordsPerPage);
  const from = totalRecords === 0 ? 0 : (page - 1) * recordsPerPage + 1;
  const to = Math.min(page * recordsPerPage, totalRecords);

  const handleSort = (columnAccessor: keyof T | string) => {
    if (!onSortStatusChange) return;

    const newDirection =
      sortStatus?.columnAccessor === columnAccessor && sortStatus?.direction === 'asc'
        ? 'desc'
        : 'asc';

    onSortStatusChange({
      columnAccessor,
      direction: newDirection,
    });
  };

  const defaultPaginationText = paginationText
    ? paginationText({ from, to, totalRecords })
    : `Showing ${from} to ${to} of ${totalRecords} records`;

  return (
    <div className="space-y-3">
      <div
        className="relative overflow-hidden"
        style={{ minHeight: minHeight ? `${minHeight}px` : undefined }}
      >
        {fetching && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column, index) => (
                <TableHead
                  key={index}
                  style={{ width: column.width }}
                  className={cn(
                    column.textAlign === 'right' && 'text-right',
                    column.textAlign === 'center' && 'text-center',
                    column.sortable && 'cursor-pointer select-none hover:bg-muted/50',
                    column.noWrap && 'whitespace-nowrap'
                  )}
                  onClick={() => column.sortable && handleSort(column.accessor)}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between gap-2',
                      column.textAlign === 'right' && 'flex-row-reverse',
                      column.textAlign === 'center' && 'justify-center'
                    )}
                  >
                    <span>{column.title}</span>
                    <div className="flex items-center gap-1">
                      {column.sortable && (
                        <>
                          {sortStatus?.columnAccessor === column.accessor ? (
                            <span className="text-xs mb-0.5">
                              {/* khong tim duoc icon nao hop */}
                              {sortStatus.direction === 'asc' ? '↑' : '↓'}
                            </span>
                          ) : (
                            <SortIcon className="size-3.5 text-muted-foreground" />
                          )}
                        </>
                      )}
                      {column.filter && (
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              className="size-6 hover:cursor-pointer "
                            >
                              {column.filtering ? (
                                <FilterIconFilled className="size-3.5" />
                              ) : (
                                <FilterIcon className="size-3.5" />
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80" align="start">
                            {column.filter}
                          </PopoverContent>
                        </Popover>
                      )}
                    </div>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {fetching && records.length === 0 ? (
              Array.from({ length: recordsPerPage }).map((_, index) => (
                <TableRow key={index}>
                  {columns.map((_, colIndex) => (
                    <TableCell key={colIndex}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : records.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-center py-10 text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <NoRecordsIcon className="size-12" />
                    <span>{noRecordsText}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              records.map((record, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((column, colIndex) => (
                    <TableCell
                      key={colIndex}
                      className={cn(
                        column.textAlign === 'right' && 'text-right',
                        column.textAlign === 'center' && 'text-center',
                        column.noWrap && 'whitespace-nowrap'
                      )}
                    >
                      {column.render
                        ? column.render(record)
                        : (record[column.accessor as keyof T] as ReactNode)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination controls */}
      <div className="border-t px-6 pt-4 pb-3">
        <DataTablePagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          recordsPerPage={recordsPerPage}
          recordsPerPageOptions={recordsPerPageOptions}
          onRecordsPerPageChange={onRecordsPerPageChange}
          recordsPerPageLabel={recordsPerPageLabel}
          paginationText={defaultPaginationText}
          fetching={fetching}
        />
      </div>
    </div>
  );
}
