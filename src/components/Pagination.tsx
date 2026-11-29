import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  itemName?: string;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize = 10,
  onPageChange,
  itemName = 'items',
  className = '',
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div
      className={`p-3.5 border-t border-gray-200 dark:border-zinc-800 bg-surface-2/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted select-none ${className}`}
    >
      {/* Item Range Summary */}
      <div className="text-center sm:text-left">
        Showing <strong className="text-ink">{startItem}</strong> to{' '}
        <strong className="text-ink">{endItem}</strong> of{' '}
        <strong className="text-ink">{totalItems}</strong> {itemName}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          {/* First Page */}
          {totalPages > 4 && (
            <button
              type="button"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition text-ink cursor-pointer"
              title="First page"
              aria-label="First page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Previous Page */}
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="p-1.5 px-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition text-ink cursor-pointer flex items-center gap-1 font-medium"
            title="Previous page"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-xs">Prev</span>
          </button>

          {/* Page numbers */}
          <div className="flex items-center gap-1 mx-1">
            {getPageNumbers().map((p, idx) => {
              if (p === '...') {
                return (
                  <span key={`ellipsis-${idx}`} className="px-1.5 py-1 text-ink-muted font-bold select-none">
                    ...
                  </span>
                );
              }
              const pageNum = p as number;
              const isActive = pageNum === currentPage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  className={`min-w-7 h-7 px-2 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center ${
                    isActive
                      ? 'bg-[#1b1e42] dark:bg-accent text-white shadow-2xs'
                      : 'border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 text-ink'
                  }`}
                  aria-label={`Page ${pageNum}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {/* Next Page */}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 px-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition text-ink cursor-pointer flex items-center gap-1 font-medium"
            title="Next page"
            aria-label="Next page"
          >
            <span className="hidden sm:inline text-xs">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {/* Last Page */}
          {totalPages > 4 && (
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition text-ink cursor-pointer"
              title="Last page"
              aria-label="Last page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
