import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
}

/**
 * App logo mark (2×2 grid). Replace the inner markup with your own logo
 * (inline SVG recommended) — keep `src/app/icon.svg` in sync.
 *
 * Size and colors come from `className`, e.g. `size-8 rounded-md`.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center bg-foreground text-background',
        className,
      )}
    >
      <div className="grid size-[40%] grid-cols-2 gap-[12%]">
        <span className="rounded-[1px] bg-background" />
        <span className="rounded-[1px] bg-background" />
        <span className="rounded-[1px] bg-background" />
        <span className="rounded-[1px] bg-background" />
      </div>
    </div>
  );
}
