import type { Route } from 'next';
import type { ReactNode } from 'react';
import type { Role } from '@/lib/rbac';

export type SidebarNavItem = {
  title: string;
  /** Typed against real routes (typedRoutes) — a typo is a compile error. */
  path: Route;
  icon?: ReactNode;
  badge?: string;
  roles?: readonly Role[];
  isActive?: boolean;
  subItems?: SidebarNavItem[];
  external?: boolean;
};

export type SidebarNavGroup = {
  label?: string;
  items: SidebarNavItem[];
  roles?: readonly Role[];
};
