// ⚠️ MOCK — demo shortcuts. Replace with project-specific actions.
import type { Route } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { PackagePlus, Package, Settings, Download, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';

const actions: { title: string; description: string; href: Route; icon: ReactNode }[] = [
  {
    title: 'Add product',
    description: 'Create a new SKU.',
    href: '/dashboard',
    icon: <PackagePlus className="size-4 text-foreground" />,
  },
  {
    title: 'Review unfulfilled',
    description: 'Orders waiting to ship.',
    href: '/dashboard',
    icon: <Package className="size-4 text-foreground" />,
  },
  {
    title: 'Store settings',
    description: 'Payments, checkouts...',
    href: '/settings',
    icon: <Settings className="size-4 text-foreground" />,
  },
  {
    title: 'Export sales',
    description: 'CSV for accountings.',
    href: '/dashboard',
    icon: <Download className="size-4 text-foreground" />,
  },
];

export function QuickActions() {
  return (
    <Card className="flex flex-col justify-between border-border/70 bg-card shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Quick actions</CardTitle>
        <CardDescription className="text-xs">Shortcuts to same destinations.</CardDescription>
      </CardHeader>
      <CardContent className="pt-1">
        <ItemGroup className="gap-1">
          {actions.map((a) => (
            <Item
              asChild
              key={a.title}
              size="sm"
              className="rounded-lg p-2.5 transition-colors hover:bg-muted/40"
            >
              <Link href={a.href} className="flex w-full items-center">
                <ItemMedia variant="icon" className="size-6 shrink-0 border-0 bg-transparent">
                  {a.icon}
                </ItemMedia>
                <ItemContent className="ml-2 min-w-0">
                  <ItemTitle className="truncate text-xs font-semibold text-foreground">
                    {a.title}
                  </ItemTitle>
                  <ItemDescription className="truncate text-[11px] text-muted-foreground">
                    {a.description}
                  </ItemDescription>
                </ItemContent>
                <ItemActions className="ml-auto pl-2">
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </ItemActions>
              </Link>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
