'use client';

import { useState } from 'react';
import { useProvinces, useDistricts, useSectors } from '@/lib/hooks/useLocations';
import { 
  useCreateProvince, useDeleteProvince, 
  useCreateDistrict, useDeleteDistrict, 
  useCreateSector, useDeleteSector 
} from '@/lib/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Map, Plus, Trash2, ChevronRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { LocationForm } from '@/components/forms/LocationForm';

export default function SuperAdminLocations() {
  const [activeTab, setActiveTab] = useState<'provinces' | 'districts' | 'sectors'>('provinces');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: provinces, isLoading: loadingProvinces } = useProvinces();
  
  const [selectedProvinceId, setSelectedProvinceId] = useState<number | null>(null);
  const { data: districts, isLoading: loadingDistricts } = useDistricts(selectedProvinceId || undefined);

  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null);
  const { data: sectors, isLoading: loadingSectors } = useSectors(selectedDistrictId || undefined);

  const createProvince = useCreateProvince();
  const deleteProvince = useDeleteProvince();
  const createDistrict = useCreateDistrict();
  const deleteDistrict = useDeleteDistrict();
  const createSector = useCreateSector();
  const deleteSector = useDeleteSector();

  const handleAdd = (data: any) => {
    if (activeTab === 'provinces') {
      createProvince.mutate(data, { onSuccess: () => setIsModalOpen(false) });
    } else if (activeTab === 'districts') {
      createDistrict.mutate({ ...data, provinceId: data.parentId }, { onSuccess: () => setIsModalOpen(false) });
    } else if (activeTab === 'sectors') {
      createSector.mutate({ ...data, districtId: data.parentId }, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    const onSuccess = () => setDeleteId(null);
    if (activeTab === 'provinces') deleteProvince.mutate(deleteId, { onSuccess });
    else if (activeTab === 'districts') deleteDistrict.mutate(deleteId, { onSuccess });
    else if (activeTab === 'sectors') deleteSector.mutate(deleteId, { onSuccess });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Location Management</h2>
          <p className="text-muted-foreground mt-1">Manage Rwanda's administrative hierarchy.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add {activeTab.slice(0, -1)}
        </Button>
      </div>

      <div className="flex gap-2 p-1 bg-gray-100 rounded-lg w-fit">
        {(['provinces', 'districts', 'sectors'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab ? 'bg-white text-[var(--med-primary)] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Navigation / Selection Column */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              {activeTab === 'provinces' ? 'Select Province' : activeTab === 'districts' ? 'Select Province' : 'Select District'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {activeTab === 'provinces' ? (
              <p className="text-xs text-muted-foreground p-2">Manage top-level provinces directly in the table.</p>
            ) : activeTab === 'districts' ? (
              provinces?.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProvinceId(p.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm flex justify-between items-center transition-colors ${
                    selectedProvinceId === p.id ? 'bg-[var(--med-primary)]/10 text-[var(--med-primary)] font-medium' : 'hover:bg-gray-50'
                  }`}
                >
                  {p.name}
                  <ChevronRight size={14} className={selectedProvinceId === p.id ? 'opacity-100' : 'opacity-30'} />
                </button>
              ))
            ) : (
              <div className="space-y-4">
                <select 
                  className="w-full p-2 text-sm border rounded-md"
                  onChange={(e) => setSelectedProvinceId(Number(e.target.value))}
                >
                  <option value="">Select Province...</option>
                  {provinces?.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {selectedProvinceId && (
                  <div className="space-y-1">
                    {districts?.map(d => (
                      <button
                        key={d.id}
                        onClick={() => setSelectedDistrictId(d.id)}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm flex justify-between items-center transition-colors ${
                          selectedDistrictId === d.id ? 'bg-[var(--med-primary)]/10 text-[var(--med-primary)] font-medium' : 'hover:bg-gray-50'
                        }`}
                      >
                        {d.name}
                        <ChevronRight size={14} className={selectedDistrictId === d.id ? 'opacity-100' : 'opacity-30'} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data List Column */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="w-5 h-5 text-[var(--med-primary)]" />
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} List
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {activeTab === 'provinces' ? (
                provinces?.map(p => (
                  <div key={p.id} className="py-3 flex justify-between items-center group">
                    <div>
                      <span className="font-medium">{p.name}</span>
                      <span className="text-xs text-gray-400 ml-2">({p.nameRw || 'N/A'})</span>
                    </div>
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setDeleteId(p.id)}>
                      <Trash2 size={14} className="text-red-500" />
                    </Button>
                  </div>
                ))
              ) : activeTab === 'districts' ? (
                !selectedProvinceId ? (
                  <p className="text-center py-8 text-muted-foreground">Select a province to view districts.</p>
                ) : districts?.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No districts found for this province.</p>
                ) : (
                  districts?.map(d => (
                    <div key={d.id} className="py-3 flex justify-between items-center group">
                      <div>
                        <span className="font-medium">{d.name}</span>
                        <span className="text-xs text-gray-400 ml-2">({d.nameRw || 'N/A'})</span>
                      </div>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setDeleteId(d.id)}>
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  ))
                )
              ) : (
                !selectedDistrictId ? (
                  <p className="text-center py-8 text-muted-foreground">Select a district to view sectors.</p>
                ) : sectors?.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No sectors found for this district.</p>
                ) : (
                  sectors?.map(s => (
                    <div key={s.id} className="py-3 flex justify-between items-center group">
                      <div>
                        <span className="font-medium">{s.name}</span>
                        <span className="text-xs text-gray-400 ml-2">({s.nameRw || 'N/A'})</span>
                      </div>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setDeleteId(s.id)}>
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  ))
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Add New ${activeTab.slice(0, -1)}`}
        description={`Define a new geographic ${activeTab.slice(0, -1)} for the system.`}
      >
        <LocationForm 
          type={activeTab.slice(0, -1) as any} 
          parents={activeTab === 'districts' ? provinces : activeTab === 'sectors' ? districts : undefined}
          onSubmit={handleAdd}
          isLoading={createProvince.isPending || createDistrict.isPending || createSector.isPending}
        />
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setIsModalOpen(false)}>Cancel</Button>
      </Modal>
      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteProvince.isPending || deleteDistrict.isPending || deleteSector.isPending}
        title={`Delete ${activeTab.slice(0, -1).charAt(0).toUpperCase() + activeTab.slice(1, -1)}`}
        description={`Are you sure you want to delete this ${activeTab.slice(0, -1)}? All sub-locations and data within it will be permanently removed.`}
      />
    </div>
  );
}
