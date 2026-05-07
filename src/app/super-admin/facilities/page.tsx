'use client';

import { useState } from 'react';
import { useFacilities, useDeleteFacility } from '@/lib/hooks';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Search, Edit, Trash2, Star, Layers, Building2, MapPin } from 'lucide-react';
import { resolveImageUrl } from '@/lib/utils';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { FacilityAssetsManager } from '@/components/facilities/FacilityAssetsManager';
import Link from 'next/link';
import Image from 'next/image';

export default function SuperAdminFacilities() {
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [manageAssetsId, setManageAssetsId] = useState<number | null>(null);
  
  const { data, isLoading } = useFacilities({ search: searchTerm, limit: 50, verified: 0 });
  const deleteFacility = useDeleteFacility();
  
  const handleDelete = () => {
    if (deleteId) {
      deleteFacility.mutate(deleteId, {
        onSuccess: () => setDeleteId(null)
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Facilities</h2>
          <p className="text-muted-foreground mt-1">Manage all healthcare facilities in the platform.</p>
        </div>
        <Link href="/super-admin/facilities/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Facility
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-[rgba(76,118,59,0.15)] shadow-sm">
        <div className="flex items-center space-x-3 flex-1">
          <Search className="w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Search facilities by name, type, or location..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md border-none bg-transparent focus-visible:ring-0 shadow-none h-auto p-0 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 border-l pl-4 border-gray-100">
          <Badge variant="secondary" className="font-mono text-[10px]">
            {data?.facilities.length || 0} Total
          </Badge>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[200px] bg-white rounded-2xl border border-gray-100 animate-pulse shadow-sm" />
          ))}
        </div>
      ) : data?.facilities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <Building2 className="w-12 h-12 text-gray-300 mb-4" />
          <p className="text-lg font-semibold text-gray-500">No facilities found</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or add a new facility.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.facilities.map((facility) => (
            <div 
              key={facility.id} 
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-[var(--med-primary)]/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative h-40 bg-gray-50 overflow-hidden">
                {facility.imageUrl ? (
                  <img 
                    src={resolveImageUrl(facility.imageUrl) || ''} 
                    alt={facility.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-2">
                    <Building2 size={40} strokeWidth={1.5} />
                    <span className="text-[10px] uppercase font-bold tracking-widest">No Image</span>
                  </div>
                )}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <Badge className="bg-white/90 backdrop-blur-md text-[var(--med-deep)] border-none shadow-sm hover:bg-white/95">
                    {facility.type.replace('_', ' ')}
                  </Badge>
                  {facility.isPartner && (
                    <Badge className="bg-[var(--med-primary)] text-white border-none shadow-sm flex items-center gap-1">
                      <Star size={10} fill="currentColor" />
                      Partner
                    </Badge>
                  )}
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <Link href={`/super-admin/facilities/${facility.id}`}>
                    <Button variant="secondary" size="icon" className="h-8 w-8 bg-white/90 backdrop-blur-md shadow-sm">
                      <Edit className="w-3.5 h-3.5 text-blue-600" />
                    </Button>
                  </Link>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-8 w-8 bg-white/90 backdrop-blur-md shadow-sm"
                    onClick={() => setDeleteId(facility.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </Button>
                </div>
              </div>

              <div className="p-5 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-[var(--med-deep)] leading-tight text-lg group-hover:text-[var(--med-primary)] transition-colors">
                      {facility.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-muted-foreground mt-1 text-[13px]">
                      <MapPin size={12} className="text-gray-400" />
                      <span>{facility.location?.district}, {facility.location?.province}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px] font-medium capitalize">
                    {facility.category || 'Public'}
                  </Badge>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 px-3 text-[12px] font-bold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg gap-2"
                    onClick={() => setManageAssetsId(facility.id)}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Offerings
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteFacility.isPending}
        title="Delete Facility"
        description="Are you sure you want to delete this facility? This action will permanently remove it from the system."
      />

      <Modal
        isOpen={!!manageAssetsId}
        onClose={() => setManageAssetsId(null)}
        title="Manage Facility Offerings"
        description="Assign services and insurances that this facility provides."
      >
        {manageAssetsId && <FacilityAssetsManager facilityId={manageAssetsId} />}
      </Modal>
    </div>
  );
}
