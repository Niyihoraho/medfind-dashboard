'use client';

import { useState } from 'react';
import { useInsuranceSchemes } from '@/lib/hooks';
import { useCreateInsurance, useUpdateInsurance, useDeleteInsurance } from '@/lib/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Plus, Edit, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { InsuranceForm } from '@/components/forms/InsuranceForm';

export default function SuperAdminInsurances() {
  const { data: insurances, isLoading } = useInsuranceSchemes();
  const createInsurance = useCreateInsurance();
  const updateInsurance = useUpdateInsurance();
  const deleteInsurance = useDeleteInsurance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInsurance, setEditingInsurance] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleCreate = (data: any) => {
    createInsurance.mutate(data, {
      onSuccess: () => setIsModalOpen(false)
    });
  };

  const handleUpdate = (data: any) => {
    updateInsurance.mutate({ id: editingInsurance.id, ...data }, {
      onSuccess: () => {
        setIsModalOpen(false);
        setEditingInsurance(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteInsurance.mutate(deleteId, {
      onSuccess: () => setDeleteId(null)
    });
  };

  const openEditModal = (insurance: any) => {
    setEditingInsurance(insurance);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Insurance Schemes</h2>
          <p className="text-muted-foreground mt-1">Manage global catalog of insurance schemes.</p>
        </div>
        <Button onClick={() => { setEditingInsurance(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Insurance
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--med-primary)]" />
            System Catalog
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8">Loading insurances...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {insurances?.map((insurance) => (
                <div key={insurance.id} className="p-4 border rounded-lg hover:border-[var(--med-primary)]/30 transition-shadow bg-white shadow-sm relative group">
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditModal(insurance)}>
                      <Edit className="w-3.5 h-3.5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteId(insurance.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    </Button>
                  </div>
                  <div className="flex flex-col h-full">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-[var(--med-deep)] pr-12">{insurance.name}</h3>
                    </div>
                    {insurance.type && (
                      <Badge variant="outline" className="text-xs mb-2 self-start capitalize">{insurance.type}</Badge>
                    )}
                    <p className="text-sm text-gray-500 flex-grow">{insurance.description || 'No description provided.'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingInsurance ? 'Edit Insurance Scheme' : 'Add New Insurance Scheme'}
        description="Define an insurance scheme that facilities can accept."
      >
        <InsuranceForm 
          initialData={editingInsurance} 
          onSubmit={editingInsurance ? handleUpdate : handleCreate}
          isLoading={createInsurance.isPending || updateInsurance.isPending}
        />
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setIsModalOpen(false)}>Cancel</Button>
      </Modal>
      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteInsurance.isPending}
        title="Delete Insurance Scheme"
        description="Are you sure you want to delete this insurance scheme? It will be removed from all organizations and facilities."
      />
    </div>
  );
}
