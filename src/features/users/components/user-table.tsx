'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldOff,
  MailPlus,
  Users as UsersIcon,
} from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Can } from '@/components/shared/role-guard';
import { UserFormDialog } from './user-form-dialog';
import { InviteUserDialog } from './invite-user-dialog';
import { useUsers } from '../api/use-queries';
import { useDeleteUser, useResetUserMfa } from '../api/use-mutations';
import type { UserEntity, UserFilterDTO } from '../types';

export function UserTable() {
  const [filters, setFilters] = React.useState<Partial<UserFilterDTO>>({
    page: 1,
    limit: 5,
    search: '',
    role: 'all',
    status: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const [formOpen, setFormOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<UserEntity | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [userToDelete, setUserToDelete] = React.useState<UserEntity | null>(null);

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [userToResetMfa, setUserToResetMfa] = React.useState<UserEntity | null>(null);

  const { data, isLoading } = useUsers(filters);
  const deleteMutation = useDeleteUser();
  const resetMfaMutation = useResetUserMfa();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleRoleChange = (role: string) => {
    setFilters((prev) => ({
      ...prev,
      role: role as UserFilterDTO['role'],
      page: 1,
    }));
  };

  const handleStatusChange = (status: string) => {
    setFilters((prev) => ({
      ...prev,
      status: status as UserFilterDTO['status'],
      page: 1,
    }));
  };

  const handleLimitChange = (limitStr: string) => {
    setFilters((prev) => ({ ...prev, limit: Number(limitStr), page: 1 }));
  };

  const handleEdit = (user: UserEntity) => {
    setSelectedUser(user);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedUser(null);
    setFormOpen(true);
  };

  const handleDeletePrompt = (user: UserEntity) => {
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteMutation.mutateAsync(userToDelete.id);
      toast.success('User deleted successfully');
      setUserToDelete(null);
    } catch {
      // Handled in mutation
    }
  };

  const confirmResetMfa = async () => {
    if (!userToResetMfa) return;
    try {
      await resetMfaMutation.mutateAsync(userToResetMfa.id);
      toast.success(`Two-factor authentication reset for ${userToResetMfa.email}`);
      setUserToResetMfa(null);
    } catch {
      // Handled in mutation
    }
  };

  const meta = data?.meta ?? { page: 1, limit: 5, total: 0, totalPages: 1 };
  const items = data?.items ?? [];
  const startItem = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.page * meta.limit, meta.total);

  const formatRole = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'moderator':
        return 'Moderator';
      default:
        return 'User';
    }
  };

  const formatStatus = (status: string) => {
    return status === 'active' ? 'Active' : 'Inactive';
  };

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative min-w-48 sm:w-72">
            <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="users-search"
              aria-label="Search users"
              placeholder="Search users..."
              value={filters.search ?? ''}
              onChange={handleSearchChange}
              className="pl-8"
            />
          </div>

          {/* Role Filter */}
          <div className="w-36">
            <Select value={filters.role ?? 'all'} onValueChange={handleRoleChange}>
              <SelectTrigger id="users-role-filter" aria-label="Filter by role">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="moderator">Moderator</SelectItem>
                <SelectItem value="user">User</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div className="w-36">
            <Select value={filters.status ?? 'all'} onValueChange={handleStatusChange}>
              <SelectTrigger id="users-status-filter" aria-label="Filter by status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Buttons (RBAC Guarded) */}
        <div className="flex shrink-0 gap-2">
          <Can permission="users:invite">
            <Button variant="outline" onClick={() => setInviteOpen(true)} className="gap-1.5">
              <MailPlus size={16} />
              <span>Invite</span>
            </Button>
          </Can>
          <Can permission="users:create">
            <Button onClick={handleCreate} className="shrink-0 gap-1.5">
              <Plus size={16} />
              <span>Add User</span>
            </Button>
          </Can>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-xl border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Created</TableHead>
              <TableHead className="w-16 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Skeleton loading state
              Array.from({ length: filters.limit ?? 5 }).map((_, i) => (
                <TableRow key={i} className="animate-pulse">
                  <TableCell>
                    <div className="h-4 w-32 rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-40 rounded bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-16 rounded-full bg-muted" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-16 rounded-full bg-muted" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="h-4 w-24 rounded bg-muted" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="ml-auto h-6 w-6 rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              // Empty state
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <UsersIcon className="h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-muted-foreground">
                      No users match your criteria.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((user) => (
                <TableRow key={user.id} data-testid="user-row">
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.role === 'admin'
                          ? 'default'
                          : user.role === 'moderator'
                            ? 'secondary'
                            : 'outline'
                      }
                      className="capitalize"
                    >
                      {user.role === 'admin' && <ShieldCheck className="mr-1 h-3 w-3" />}
                      {formatRole(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        user.status === 'active'
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'border-muted text-muted-foreground'
                      }
                    >
                      {formatStatus(user.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label="Actions">
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <Can permission="users:update">
                          <DropdownMenuItem
                            onClick={() => handleEdit(user)}
                            className="cursor-pointer"
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            <span>Edit</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setUserToResetMfa(user)}
                            className="cursor-pointer"
                          >
                            <ShieldOff className="mr-2 h-4 w-4" />
                            <span>Reset 2FA</span>
                          </DropdownMenuItem>
                        </Can>
                        <Can permission="users:delete">
                          <DropdownMenuItem
                            onClick={() => handleDeletePrompt(user)}
                            className="cursor-pointer text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            <span>Delete</span>
                          </DropdownMenuItem>
                        </Can>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Toolbar */}
        <div className="flex flex-col gap-3 border-t p-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span>Showing</span>
            <span className="font-medium text-foreground">
              {startItem}-{endItem}
            </span>
            <span>of</span>
            <span className="font-medium text-foreground">{meta.total}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5">
              <span>Per page:</span>
              <div className="w-16">
                <Select value={String(filters.limit ?? 5)} onValueChange={handleLimitChange}>
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.max(1, (prev.page ?? 1) - 1),
                  }))
                }
                disabled={meta.page <= 1 || isLoading}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
              </Button>
              <span className="px-2">
                Page {meta.page} of {Math.max(meta.totalPages, 1)}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.min(meta.totalPages, (prev.page ?? 1) + 1),
                  }))
                }
                disabled={meta.page >= meta.totalPages || isLoading}
                aria-label="Next page"
              >
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Form Dialog for Create & Edit */}
      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={selectedUser} />

      {/* Confirm Dialog for Deletion */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete user"
        description="The user is signed out everywhere and can no longer sign in. Their email can be used for a new account."
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />

      {/* Confirm Dialog for 2FA reset (lost authenticator) */}
      <ConfirmDialog
        open={userToResetMfa !== null}
        onOpenChange={(open) => !open && setUserToResetMfa(null)}
        title="Reset two-factor authentication"
        description={`Turns off 2FA for ${userToResetMfa?.email ?? 'this user'} and signs them out everywhere. If their role requires 2FA, they set it up again at their next sign-in.`}
        confirmLabel="Reset 2FA"
        variant="destructive"
        isLoading={resetMfaMutation.isPending}
        onConfirm={confirmResetMfa}
      />

      <InviteUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}
