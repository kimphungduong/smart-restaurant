import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HiOutlineEllipsisHorizontal as PaginationEllipsis } from 'react-icons/hi2';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface DataTablePaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  recordsPerPage: number;
  recordsPerPageOptions?: number[];
  onRecordsPerPageChange: (perPage: number) => void;
  recordsPerPageLabel?: string;
  paginationText: string;
  fetching?: boolean;
}

function getPages(page: number, totalPages: number): (number | '...')[] {
  const pages: (number | '...')[] = [];

  if (totalPages <= 4) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }

  if (page < 4) {
    pages.push(1, 2, 3, 4, '...', totalPages);
  } else if (page >= 4 && page < totalPages - 1) {
    pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
  } else {
    pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
  }

  return pages;
}

export function DataTablePagination({
  page,
  totalPages,
  onPageChange,
  recordsPerPage,
  recordsPerPageOptions = [10, 20, 50],
  onRecordsPerPageChange,
  recordsPerPageLabel = 'Records per page',
  paginationText,
  fetching = false,
}: DataTablePaginationProps) {
  const safeTotalPages = totalPages || 1;
  const pagesToShow = getPages(page, safeTotalPages);

  const handleChangePage = (p: number) => {
    if (!fetching && p !== page && p >= 1 && p <= safeTotalPages) {
      onPageChange(p);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3 items-center xl:flex-row xl:items-center">
      {/* Left: per-page */}
      <div className="flex items-center justify-center gap-2 xl:justify-start">
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {recordsPerPageLabel}:
        </span>
        <Select
          value={String(recordsPerPage)}
          onValueChange={(val) => onRecordsPerPageChange(Number(val))}
          disabled={fetching}
        >
          <SelectTrigger className="w-20 hover:cursor-pointer">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {recordsPerPageOptions.map((option) => (
              <SelectItem key={option} value={String(option)} className="hover:cursor-pointer ">
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Right: text + pagination */}
      <div className="flex flex-col gap-2 items-center sm:flex-row sm:gap-4 xl:ml-auto">
        <span className="text-sm text-muted-foreground text-center whitespace-nowrap">
          {paginationText}
        </span>

        <Pagination className="mx-0 w-auto">
          <PaginationContent className="flex-wrap justify-center gap-1">
            {/* Prev icon-only */}
            <PaginationItem>
              <PaginationLink
                size="icon"
                aria-label="Previous page"
                onClick={page === 1 || fetching ? undefined : () => handleChangePage(page - 1)}
                className={cn(
                  'cursor-pointer',
                  (page === 1 || fetching) && 'pointer-events-none opacity-50'
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </PaginationLink>
            </PaginationItem>

            {pagesToShow.map((p, idx) => (
              <PaginationItem key={idx} className="hidden sm:block">
                {p === '...' ? (
                  <PaginationEllipsis className="flex size-5 items-center justify-center " />
                ) : (
                  <PaginationLink
                    isActive={p === page}
                    onClick={() => handleChangePage(p)}
                    className={cn('cursor-pointer', fetching && 'pointer-events-none opacity-50')}
                  >
                    {p}
                  </PaginationLink>
                )}
              </PaginationItem>
            ))}

            {/* Mobile: chỉ hiện page hiện tại */}
            <PaginationItem className="sm:hidden">
              <PaginationLink isActive className="pointer-events-none">
                {page}
              </PaginationLink>
            </PaginationItem>

            {/* Next icon-only */}
            <PaginationItem>
              <PaginationLink
                size="icon"
                aria-label="Next page"
                onClick={
                  page === safeTotalPages || fetching ? undefined : () => handleChangePage(page + 1)
                }
                className={cn(
                  'cursor-pointer',
                  (page === safeTotalPages || fetching) && 'pointer-events-none opacity-50'
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
