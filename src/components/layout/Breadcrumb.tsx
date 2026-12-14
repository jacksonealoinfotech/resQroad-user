import { Breadcrumb as AntBreadcrumb } from 'antd';
import { Link } from 'react-router-dom';

import type { BreadcrumbItem } from '@/types';

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <AntBreadcrumb
      className={className}
      items={items.map((item, index) => {
        const isLast = index === items.length - 1;
        return {
          title:
            item.path && !isLast ? (
              <Link to={item.path} className="hover:text-[var(--color-primary)]">
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            ),
        };
      })}
    />
  );
}
