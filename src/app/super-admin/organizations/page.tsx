'use client';

import { useState } from 'react';
import { useOrganizations, useCreateOrganization, useUpdateOrganization, useDeleteOrganization, useAddOrganizationInsurance, useRemoveOrganizationInsurance } from '@/lib/hooks/useAdmin';
import { useInsuranceSchemes } from '@/lib/hooks/useLookups';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Edit, Trash2, Building2, Eye, ShieldCheck, Info } from 'lucide-react';
import { OrganizationForm } from '@/components/forms/OrganizationForm';
import { Modal } from '@/components/ui/Modal'; 
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Select } from '@/components/ui/Select';
import Link from 'next/link';

export default function OrganizationsPage() {
  const { data: organizations, isLoading } = useOrganizations();
  const createOrg = useCreateOrganization();
  const updateOrg = useUpdateOrganization();
  const deleteOrg = useDeleteOrganization();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewingOrg, setViewingOrg] = useState<any>(null);
  const [manageInsurancesOrg, setManageInsurancesOrg] = useState<any>(null);
  const [selectedInsuranceId, setSelectedInsuranceId] = useState<number | ''>('');
  const [insuranceToRemove, setInsuranceToRemove] = useState<number | null>(null);

  const addInsurance = useAddOrganizationInsurance();
  const removeInsurance = useRemoveOrganizationInsurance();
  const { data: allInsurances } = useInsuranceSchemes();

  const handleCreate = (data: any) => {
    createOrg.mutate(data, {
      onSuccess: () => {
        setIsModalOpen(false);
      }
    });
  };

  const handleUpdate = (data: any) => {
    updateOrg.mutate({ id: editingOrg.id, ...data }, {
      onSuccess: () => {
        setIsModalOpen(false);
        setEditingOrg(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteOrg.mutate(deleteId, {
      onSuccess: () => setDeleteId(null)
    });
  };

  const openEditModal = (org: any) => {
    setEditingOrg(org);
    setIsModalOpen(true);
  };

  const handleAddInsurance = () => {
    if (!selectedInsuranceId || !viewingOrg) return;
    const insuranceId = Number(selectedInsuranceId);
    addInsurance.mutate({ id: viewingOrg.id, insuranceId }, {
      onSuccess: (data) => {
        setSelectedInsuranceId('');
        // Update local state for immediate feedback
        if (manageInsurancesOrg) {
          setManageInsurancesOrg({
            ...manageInsurancesOrg,
            insurances: [...(manageInsurancesOrg.insurances || []), data]
          });
        }
        if (viewingOrg) {
          setViewingOrg({
            ...viewingOrg,
            insurances: [...(viewingOrg.insurances || []), data]
          });
        }
        alert("Insurance added successfully to the organization network.");
      },
      onError: (err: any) => {
        alert("Failed to add insurance: " + (err.response?.data?.error || err.message));
      }
    });
  };

  const handleRemoveInsurance = () => {
    const org = viewingOrg || manageInsurancesOrg;
    if (!insuranceToRemove || !org) return;
    
    removeInsurance.mutate({ id: org.id, insuranceId: insuranceToRemove }, {
      onSuccess: () => {
        if (manageInsurancesOrg) {
          setManageInsurancesOrg({
            ...manageInsurancesOrg,
            insurances: manageInsurancesOrg.insurances.filter((i: any) => i.insuranceId !== insuranceToRemove)
          });
        }
        if (viewingOrg) {
          setViewingOrg({
            ...viewingOrg,
            insurances: viewingOrg.insurances.filter((i: any) => i.insuranceId !== insuranceToRemove)
          });
        }
        setInsuranceToRemove(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Organizations</h2>
          <p className="text-muted-foreground mt-1">Manage hospital networks, companies, and NGOs.</p>
        </div>
        <Button onClick={() => { setEditingOrg(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Organization
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Facilities</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Loading organizations...</TableCell>
                </TableRow>
              ) : organizations?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">No organizations found.</TableCell>
                </TableRow>
              ) : (
                organizations?.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[var(--med-deep)]">{org.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{org.ownershipType} Network</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={org.ownershipType === 'public' ? 'default' : org.ownershipType === 'private' ? 'success' : 'warning'}>
                        {org.ownershipType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">{org.email || '-'}</span>
                        <span className="text-[11px] text-muted-foreground">{org.phone || '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono">
                        {org._count?.facilities || 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {org.ownershipType === 'private' && (
                          <Button variant="ghost" size="icon" onClick={() => setManageInsurancesOrg(org)} title="Manage Network Insurances">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => setViewingOrg(org)} title="View Details">
                          <Eye className="w-4 h-4 text-gray-400 group-hover/row:text-[var(--med-primary)] transition-colors" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditModal(org)}>
                          <Edit className="w-4 h-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(org.id)} title="Delete Organization">
                          <Trash2 className="w-4 h-4 text-red-600" />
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
        title={editingOrg ? 'Edit Organization' : 'Add New Organization'}
        description="Enter the organization details to manage hospital networks."
      >
        <OrganizationForm 
          initialData={editingOrg} 
          onSubmit={editingOrg ? handleUpdate : handleCreate}
          isLoading={createOrg.isPending || updateOrg.isPending}
        />
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setIsModalOpen(false)}>Cancel</Button>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewingOrg}
        onClose={() => setViewingOrg(null)}
        title="Organization Details"
        description="Detailed information about the healthcare network."
      >
        {viewingOrg && (
          <div className="space-y-6 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Name</p>
                <p className="font-semibold text-[var(--med-deep)]">{viewingOrg.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Type</p>
                <Badge variant={viewingOrg.ownershipType === 'public' ? 'default' : 'success'}>
                  {viewingOrg.ownershipType}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Email</p>
                <p className="text-sm">{viewingOrg.email || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Phone</p>
                <p className="text-sm">{viewingOrg.phone || '-'}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-[rgba(76,118,59,0.1)]">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2">Connected Facilities</p>
              <div className="bg-[var(--med-surface)] rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-[rgba(76,118,59,0.1)]">
                    <Building2 className="w-5 h-5 text-[var(--med-primary)]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{viewingOrg._count?.facilities || 0} Facilities</p>
                    <p className="text-xs text-muted-foreground">Managed under this network</p>
                  </div>
                </div>
                <Link href={`/super-admin/facilities?orgId=${viewingOrg.id}`}>
                  <Button variant="outline" size="sm">Manage</Button>
                </Link>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button onClick={() => setViewingOrg(null)}>Close Details</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Manage Insurances Modal */}
      <Modal
        isOpen={!!manageInsurancesOrg}
        onClose={() => setManageInsurancesOrg(null)}
        title="Manage Network Insurances"
        description="Assign insurances that apply to all facilities in this private network."
      >
        {manageInsurancesOrg && (
          <div className="space-y-6 py-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-white p-4 rounded-xl border border-[rgba(76,118,59,0.15)] shadow-sm">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Add a New Insurance Scheme</label>
              <div className="flex gap-3">
                <Select
                  value={selectedInsuranceId}
                  onChange={(e) => setSelectedInsuranceId(e.target.value ? Number(e.target.value) : '')}
                  options={[
                    { value: '', label: 'Search or select an insurance scheme...' },
                    ...(allInsurances?.filter(ins => !manageInsurancesOrg.insurances?.some((fi: any) => fi.insuranceId === ins.id)).map(ins => ({ value: ins.id, label: ins.name })) || [])
                  ]}
                  className="flex-1 h-11"
                />
                <Button 
                  onClick={() => {
                    if (!selectedInsuranceId) return;
                    const insuranceId = Number(selectedInsuranceId);
                    setSelectedInsuranceId(''); // Instant feedback
                    addInsurance.mutate({ id: manageInsurancesOrg.id, insuranceId }, {
                      onSuccess: (data) => {
                        setManageInsurancesOrg({
                          ...manageInsurancesOrg,
                          insurances: [...(manageInsurancesOrg.insurances || []), data]
                        });
                      }
                    });
                  }} 
                  disabled={!selectedInsuranceId}
                  className="h-11 px-6 shadow-sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Assign
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground mt-3 flex items-center gap-1.5 bg-blue-50/50 p-2 rounded-md border border-blue-100/50">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                Changes will automatically propagate to all <strong>{manageInsurancesOrg._count?.facilities || 0} facilities</strong> in this network.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Currently Assigned Insurances
                <Badge variant="secondary" className="ml-auto text-[10px] font-mono">{manageInsurancesOrg.insurances?.length || 0}</Badge>
              </h4>
              
              {manageInsurancesOrg.insurances?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                  <ShieldCheck className="w-8 h-8 text-gray-300 mb-3" />
                  <p className="text-sm font-medium text-gray-500">No insurances assigned</p>
                  <p className="text-xs text-gray-400 mt-1 text-center max-w-[250px]">Assign accepted insurances to indicate coverage across this network.</p>
                </div>
              ) : (
                <div className="grid gap-2">
                  {manageInsurancesOrg.insurances?.map((fi: any) => (
                    <div key={fi.insuranceId} className="group flex justify-between items-center p-3.5 bg-white rounded-lg border border-gray-100 shadow-sm hover:border-[var(--med-primary)]/40 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${fi.insurance?.type === 'public' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-purple-50 border-purple-100 text-purple-600'}`}>
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-[13px] text-[var(--med-deep)]">{fi.insurance?.name}</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{fi.insurance?.type}</span>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                        onClick={() => setInsuranceToRemove(Number(fi.insuranceId))}
                        title="Remove Insurance from Network"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <Button onClick={() => setManageInsurancesOrg(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal 
        isOpen={!!insuranceToRemove}
        onClose={() => setInsuranceToRemove(null)}
        onConfirm={handleRemoveInsurance}
        isLoading={removeInsurance.isPending}
        title="Remove Network Insurance"
        description="Are you sure you want to remove this insurance from the entire network? All facilities in this organization will stop accepting it."
      />

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteOrg.isPending}
        title="Delete Organization"
        description="Are you sure you want to delete this organization? This will NOT delete its facilities, but they will become unlinked."
      />
    </div>
  );
}
