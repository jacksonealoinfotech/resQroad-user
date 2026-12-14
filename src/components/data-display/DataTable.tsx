import { Table as AntTable, type TableProps as AntTableProps } from 'antd';
import type { ReactNode } from 'react';

import { Pagination } from '@/components/data-display/Pagination';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

export interface DataTableProps<TRecord extends object> extends Omit<
  AntTableProps<TRecord>,
  'pagination' | 'title'
> {
  dataSource: TRecord[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number, pageSize: number) => void;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  toolbar?: ReactNode;
  className?: string;
}

const DEFAULT_TABLE_SCROLL: AntTableProps<object>['scroll'] = { x: 'max-content' };

export function DataTable<TRecord extends object>({
  dataSource,
  pagination,
  onPageChange,
  isError = false,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  toolbar,
  className,
  loading,
  scroll = DEFAULT_TABLE_SCROLL,
  ...props
}: DataTableProps<TRecord>) {
  if (isError) {
    return (
      <ErrorState
        title="Failed to load table data"
        description={errorMessage}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  const showEmpty = !loading && dataSource.length === 0;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] shadow-[var(--shadow-xs)]',
        className,
      )}
    >
      {toolbar ? (
        <div className="border-b border-[var(--color-border)] px-4 py-3">{toolbar}</div>
      ) : null}

      {showEmpty ? (
        <div className="p-4">
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
            className="border-none py-10"
          />
        </div>
      ) : (
        <AntTable<TRecord>
          dataSource={dataSource}
          loading={loading}
          pagination={false}
          scroll={scroll}
          {...props}
        />
      )}

      {pagination && pagination.totalItems > 0 && onPageChange ? (
        <div className="border-t border-[var(--color-border)] px-4">
          <Pagination
            current={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.totalItems}
            onChange={onPageChange}
          />
        </div>
      ) : null}
    </div>
  );
}
