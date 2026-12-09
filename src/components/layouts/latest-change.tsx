'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface LatestChangeProps {
  badge?: string;
  title?: string;
  description?: string;
  readMoreLabel?: string;
  readMoreHref?: string;
  className?: string;
}

export function LatestChange({
  badge = 'UPDATE',
  title = 'Next.js 16 Template',
  description = 'App shell with RBAC & themes.',
  readMoreLabel = 'Changelog',
  readMoreHref = '#',
  className,
}: LatestChangeProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={cn(
        'group/latest-change size-full min-h-24 justify-center rounded-lg border border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground',
        'relative flex size-full flex-col gap-1 overflow-hidden p-3 *:text-nowrap',
        'transition-all duration-300 ease-in-out group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:m-0 group-data-[collapsible=icon]:max-h-0 group-data-[collapsible=icon]:min-h-0 group-data-[collapsible=icon]:scale-95 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:opacity-0',
        className,
      )}
    >
      <span className="font-mono text-[10px] font-light text-muted-foreground">{badge}</span>
      <p className="truncate text-xs font-medium">{title}</p>
      <span className="truncate text-[10px] text-muted-foreground">{description}</span>
      <Button
        asChild
        className="h-auto w-max px-0 py-1 text-xs font-light text-primary hover:underline"
        size="sm"
        variant="link"
      >
        <a href={readMoreHref}>{readMoreLabel}</a>
      </Button>
      <Button
        className="absolute top-2 right-2 z-10 size-5 rounded-full p-0 text-muted-foreground opacity-0 transition-opacity group-hover/latest-change:opacity-100 hover:text-foreground"
        onClick={() => setIsOpen(false)}
        size="icon"
        variant="ghost"
        aria-label="Dismiss update"
      >
        <X className="size-3" />
      </Button>
    </div>
  );
}
