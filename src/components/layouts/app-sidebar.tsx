'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  BarChart3,
  ShoppingCart,
  FileText,
  Users,
  Megaphone,
  Settings,
  Plus,
  Search,
  HelpCircle,
  ScrollText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { NavGroup } from '@/components/layouts/nav-group';
import { LatestChange } from '@/components/layouts/latest-change';
import { BrandMark } from '@/components/shared/brand-mark';
import { siteConfig } from '@/config/site';
import type { SidebarNavGroup } from '@/components/layouts/nav-config';

interface AppSidebarProps {
  userName?: string;
  userRole?: string;
}

export function AppSidebar({}: AppSidebarProps = {}) {
  const pathname = usePathname();

  const isRouteActive = (route: string) => {
    return pathname === `/${route}` || (route === 'dashboard' && pathname === '/');
  };

  const navGroups: SidebarNavGroup[] = [
    {
      label: 'Overview',
      items: [
        {
          title: 'Dashboard',
          path: '/dashboard',
          icon: <LayoutGrid className="size-4 shrink-0" />,
          isActive: isRouteActive('dashboard'),
        },
        {
          title: 'Sales',
          path: '/dashboard',
          icon: <BarChart3 className="size-4 shrink-0" />,
        },
      ],
    },
    {
      label: 'Store',
      items: [
        {
          title: 'Orders',
          path: '/dashboard',
          icon: <ShoppingCart className="size-4 shrink-0" />,
          subItems: [
            { title: 'All orders', path: '/dashboard' },
            { title: 'Unfulfilled', path: '/dashboard' },
            { title: 'Returns', path: '/dashboard' },
          ],
        },
        {
          title: 'Products',
          path: '/dashboard',
          icon: <FileText className="size-4 shrink-0" />,
          subItems: [
            { title: 'Catalog', path: '/dashboard' },
            { title: 'Inventory', path: '/dashboard' },
            { title: 'Collections', path: '/dashboard' },
          ],
        },
        {
          title: 'Customers',
          path: '/users',
          icon: <Users className="size-4 shrink-0" />,
          roles: ['admin', 'moderator'],
          isActive: isRouteActive('users'),
        },
        {
          title: 'Marketing',
          path: '/dashboard',
          icon: <Megaphone className="size-4 shrink-0" />,
        },
      ],
    },
    {
      label: 'Settings',
      items: [
        {
          title: 'Store settings',
          path: '/settings',
          icon: <Settings className="size-4 shrink-0" />,
          isActive: isRouteActive('settings') || isRouteActive('profile'),
          subItems: [
            { title: 'Store profile', path: '/profile' },
            { title: 'Shipping & delivery', path: '/settings' },
            { title: 'Payments', path: '/settings' },
          ],
        },
        {
          title: 'Audit log',
          path: '/audit-logs',
          icon: <ScrollText className="size-4 shrink-0" />,
          roles: ['admin'],
          isActive: isRouteActive('audit-logs'),
        },
      ],
    },
  ];

  return (
    <Sidebar collapsible="icon" variant="floating">
      {/* Brand Header — name from src/config/site.ts */}
      <SidebarHeader className="h-14 justify-center px-2 transition-all duration-300 ease-in-out">
        <SidebarMenuButton
          size="lg"
          asChild
          className="justify-start p-0 transition-all duration-300 ease-in-out hover:bg-transparent"
        >
          <Link
            href="/dashboard"
            className="flex items-center justify-start gap-2.5 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:gap-0"
          >
            <BrandMark className="size-8 rounded-md transition-transform duration-300 ease-in-out hover:scale-105" />
            <span className="max-w-28 overflow-hidden text-sm font-semibold tracking-tight whitespace-nowrap text-foreground opacity-100 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
              {siteConfig.name}
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>

      {/* Main Content */}
      <SidebarContent className="px-2 transition-all duration-300 ease-in-out">
        {/* Quick Action + Search button row */}
        <SidebarGroup className="mb-3 p-0 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:mb-2">
          <div className="flex items-center justify-start gap-2 px-0 transition-all duration-300 ease-in-out">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="h-8 flex-1 justify-start gap-2 overflow-hidden rounded-md bg-foreground text-xs font-medium text-background transition-all duration-300 ease-in-out group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:min-w-8 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:p-2 hover:bg-foreground/90"
                  asChild
                >
                  <Link href="/dashboard" className="flex items-center justify-start gap-2">
                    <Plus className="size-4 shrink-0 transition-transform duration-300 ease-in-out" />
                    <span className="max-w-28 overflow-hidden whitespace-nowrap opacity-100 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
                      Add product
                    </span>
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Add product</TooltipContent>
            </Tooltip>
            <Button
              aria-label="Search"
              size="icon"
              variant="outline"
              className="size-8 shrink-0 overflow-hidden rounded-md border-border/60 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:scale-75 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:opacity-0"
            >
              <Search className="size-4 text-muted-foreground transition-transform duration-300 ease-in-out" />
            </Button>
          </div>
        </SidebarGroup>

        {/* Navigation Groups */}
        {navGroups.map((group, index) => (
          <NavGroup key={`sidebar-group-${index}`} {...group} />
        ))}
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="p-2 transition-all duration-300 ease-in-out">
        <LatestChange
          badge="UPDATE"
          title="Smarter shipping quotes"
          description="Real-time rates at checkout now."
          readMoreLabel="Changelog"
          readMoreHref="#"
        />
        <SidebarMenu className="mt-2 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:mt-0">
          <SidebarMenuItem className="transition-all duration-300 ease-in-out">
            <SidebarMenuButton
              asChild
              tooltip="Seller help"
              className="justify-start text-xs text-muted-foreground transition-all duration-300 ease-in-out hover:text-foreground"
              size="sm"
            >
              <Link
                href="/settings"
                className="flex items-center justify-start gap-2 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:gap-0"
              >
                <HelpCircle className="size-4 shrink-0 transition-transform duration-300 ease-in-out" />
                <span className="max-w-28 overflow-hidden whitespace-nowrap opacity-100 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
                  Seller help
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
