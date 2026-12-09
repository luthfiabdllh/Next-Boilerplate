'use client';

import Link from 'next/link';
import { User as UserIcon, Settings, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCurrentUser } from '@/features/auth/api/use-queries';
import { useLogout } from '@/features/auth/api/use-mutations';

interface NavUserProps {
  userName?: string;
  userEmail?: string;
  userRole?: string;
  userAvatar?: string;
  logoutLabel?: string;
}

export function NavUser({
  userName = 'User',
  userEmail,
  userRole,
  userAvatar,
  logoutLabel = 'Sign out',
}: NavUserProps) {
  const { data: currentUser } = useCurrentUser();
  const logoutMutation = useLogout();

  const name = currentUser?.name || userName;
  const email = currentUser?.email || userEmail || 'user@example.com';
  const role = currentUser?.role || userRole || 'user';

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // No avatar → AvatarFallback renders the initials
  const avatarSrc = userAvatar || undefined;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full p-0.5 transition-all outline-none hover:ring-2 hover:ring-primary/20 focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`User menu for ${name}`}
        >
          <Avatar className="size-8 cursor-pointer border border-border">
            <AvatarImage src={avatarSrc} alt={name} />
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-2 shadow-lg" sideOffset={8}>
        <DropdownMenuLabel className="p-2 font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border border-border">
              <AvatarImage src={avatarSrc} alt={name} />
              <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col space-y-0.5 overflow-hidden text-left">
              <span className="truncate text-sm font-semibold text-foreground">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{email}</span>
              <div className="pt-0.5">
                <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px] uppercase">
                  {role}
                </Badge>
              </div>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile" className="flex cursor-pointer items-center gap-2.5 py-1.5">
              <UserIcon className="size-4 text-muted-foreground" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings" className="flex cursor-pointer items-center gap-2.5 py-1.5">
              <Settings className="size-4 text-muted-foreground" />
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          id="logout-button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex cursor-pointer items-center gap-2.5 py-1.5 font-medium text-destructive focus:bg-destructive/10 focus:text-destructive"
          aria-label={logoutLabel}
        >
          <LogOut className="size-4" />
          <span>{logoutMutation.isPending ? 'Signing out...' : logoutLabel}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
