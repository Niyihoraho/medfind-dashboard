'use client';

import { useState } from 'react';
import { useUsers, useUpdateUserRole, useCreateUser, useDeleteUser } from '@/lib/hooks/useAdmin';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { UserPlus, Shield, User as UserIcon, Trash2, Eye } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { UserForm } from '@/components/forms/UserForm';

export default function SuperAdminUsers() {
  const { data: users, isLoading } = useUsers();
  const updateUserRole = useUpdateUserRole();
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [roleChangeInfo, setRoleChangeInfo] = useState<{ id: number, nextRole: string } | null>(null);

  const handleCreate = (data: any) => {
    createUser.mutate(data, {
      onSuccess: () => setIsModalOpen(false)
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteUser.mutate(deleteId, {
      onSuccess: () => setDeleteId(null)
    });
  };

  const handleRoleChangeAction = () => {
    if (!roleChangeInfo) return;
    updateUserRole.mutate({ id: roleChangeInfo.id, role: roleChangeInfo.nextRole }, {
      onSuccess: () => setRoleChangeInfo(null)
    });
  };

  const handleRoleChangePrompt = (userId: number, currentRole: string) => {
    const roles = ['patient', 'facility_admin', 'super_admin'];
    const nextRole = roles[(roles.indexOf(currentRole) + 1) % roles.length];
    setRoleChangeInfo({ id: userId, nextRole });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">User Management</h2>
          <p className="text-muted-foreground mt-1">Manage system access and roles.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Loading users...</TableCell>
                </TableRow>
              ) : (
                users?.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-[var(--med-deep)]">{user.fullName}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <button 
                        onClick={() => handleRoleChangePrompt(user.id, user.role)}
                        className="hover:opacity-80 transition-opacity"
                      >
                        <Badge variant={user.role === 'super_admin' ? 'default' : user.role === 'facility_admin' ? 'success' : 'outline'}>
                          {user.role === 'super_admin' ? <Shield className="w-3 h-3 mr-1" /> : <UserIcon className="w-3 h-3 mr-1" />}
                          {user.role}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="text-sm font-medium tabular-nums text-muted-foreground">{user.phone || '-'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal text-[10px]">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setViewingUser(user)}>
                          <Eye className="w-4 h-4 text-gray-400 group-hover/row:text-[var(--med-primary)] transition-colors" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteId(user.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New User"
        description="Create a new user account manually."
      >
        <UserForm 
          onSubmit={handleCreate}
          isLoading={createUser.isPending}
        />
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setIsModalOpen(false)}>Cancel</Button>
      </Modal>

      {/* View User Details Modal */}
      <Modal
        isOpen={!!viewingUser}
        onClose={() => setViewingUser(null)}
        title="User Account Details"
        description="Detailed information about this user account."
      >
        {viewingUser && (
          <div className="space-y-6 py-2">
            <div className="flex items-center gap-4 p-4 bg-[var(--med-surface)] rounded-xl border border-[rgba(76,118,59,0.1)]">
              <div className="w-14 h-14 rounded-full bg-[var(--med-primary)] flex items-center justify-center text-white text-xl font-bold">
                {viewingUser.fullName.charAt(0)}
              </div>
              <div>
                <h4 className="text-lg font-bold text-[var(--med-deep)]">{viewingUser.fullName}</h4>
                <p className="text-sm text-muted-foreground">{viewingUser.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Role</p>
                <Badge variant={viewingUser.role === 'super_admin' ? 'default' : viewingUser.role === 'facility_admin' ? 'success' : 'outline'}>
                  {viewingUser.role}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Phone</p>
                <p className="text-sm font-medium tabular-nums">{viewingUser.phone || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Joined System</p>
                <p className="text-sm">{viewingUser.createdAt ? new Date(viewingUser.createdAt).toLocaleString() : '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Preferred Language</p>
                <p className="text-sm uppercase">{viewingUser.preferredLanguage || 'en'}</p>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button onClick={() => setViewingUser(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteUser.isPending}
        title="Delete User Account"
        description="Are you sure you want to delete this user? All their data will be permanently removed and this action cannot be undone."
      />

      <ConfirmModal 
        isOpen={!!roleChangeInfo}
        onClose={() => setRoleChangeInfo(null)}
        onConfirm={handleRoleChangeAction}
        isLoading={updateUserRole.isPending}
        variant="warning"
        title="Change User Role"
        description={`Are you sure you want to change this user's role to ${roleChangeInfo?.nextRole}? This will change their access level across the platform.`}
      />
    </div>
  );
}
