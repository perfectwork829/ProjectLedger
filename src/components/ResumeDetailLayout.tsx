import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

function flattenSections(children: ReactNode): ReactNode[] {
  const items: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (child == null || typeof child === 'boolean') return;
    if (isValidElement(child) && child.type === Fragment) {
      items.push(...flattenSections(child.props.children));
      return;
    }
    items.push(child);
  });
  return items;
}

export function ResumeDetailLayout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const items = flattenSections(children);

  return (
    <div className={cn('columns-1 gap-x-10 lg:columns-2', className)}>
      {items.map((child, index) => (
        <div key={index} className="mb-8 break-inside-avoid">
          {child}
        </div>
      ))}
    </div>
  );
}
