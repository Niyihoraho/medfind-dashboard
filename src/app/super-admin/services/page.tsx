'use client';

import { useState } from 'react';
import { useServices } from '@/lib/hooks';
import { useCreateService, useUpdateService, useDeleteService } from '@/lib/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldPlus, Plus, Edit, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ServiceForm } from '@/components/forms/ServiceForm';

export default function SuperAdminServices() {
  const { data: services, isLoading } = useServices();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleCreate = (data: any) => {
    createService.mutate(data, {
      onSuccess: () => setIsModalOpen(false)
    });
  };

  const handleUpdate = (data: any) => {
    updateService.mutate({ id: editingService.id, ...data }, {
      onSuccess: () => {
        setIsModalOpen(false);
        setEditingService(null);
      }
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteService.mutate(deleteId, {
      onSuccess: () => setDeleteId(null)
    });
  };

  const openEditModal = (service: any) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Medical Services</h2>
          <p className="text-muted-foreground mt-1">Manage global catalog of medical services.</p>
        </div>
        <Button onClick={() => { setEditingService(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldPlus className="w-5 h-5 text-[var(--med-primary)]" />
            System Catalog
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8">Loading services...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services?.map((service) => (
                <div key={service.id} className="p-4 border rounded-lg hover:border-[var(--med-primary)]/30 transition-shadow bg-white shadow-sm relative group">
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditModal(service)}>
                      <Edit className="w-3.5 h-3.5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteId(service.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    </Button>
                  </div>
                  <div className="flex flex-col h-full">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-[var(--med-deep)] pr-12">{service.name}</h3>
                    </div>
                    {service.category && (
                      <Badge variant="outline" className="text-xs mb-2 self-start">{service.category}</Badge>
                    )}
                    <p className="text-sm text-gray-500 flex-grow">{service.description || 'No description provided.'}</p>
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
        title={editingService ? 'Edit Service' : 'Add New Service'}
        description="Define a medical service that facilities can offer."
      >
        <ServiceForm 
          initialData={editingService} 
          onSubmit={editingService ? handleUpdate : handleCreate}
          isLoading={createService.isPending || updateService.isPending}
        />
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setIsModalOpen(false)}>Cancel</Button>
      </Modal>
      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteService.isPending}
        title="Delete Service"
        description="Are you sure you want to delete this service? It will be removed from all facilities."
      />
    </div>
  );
}
