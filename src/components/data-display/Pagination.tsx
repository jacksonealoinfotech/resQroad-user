import { Pagination as AntPagination, type PaginationProps as AntPaginationProps } from 'antd';

import { PAGINATION_DEFAULTS } from '@/constants/app.constants';
import { cn } from '@/lib/utils';

const DEFAULT_PAGE_SIZE_OPTIONS = [...PAGINATION_DEFAULTS.PAGE_SIZE_OPTIONS];
const defaultShowTotal: NonNullable<AntPaginationProps['showTotal']> = (total, range) =>
  `${range[0]}-${range[1]} of ${total} items`;

export interface PaginationProps extends AntPaginationProps {
  className?: string;
}

export function Pagination({
  className,
  showSizeChanger = true,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  showTotal = defaultShowTotal,
  ...props
}: PaginationProps) {
  return (
    <div className={cn('flex items-center justify-end py-3', className)}>
      <AntPagination
        showSizeChanger={showSizeChanger}
        pageSizeOptions={pageSizeOptions}
        showTotal={showTotal}
        {...props}
      />
    </div>
  );
}
