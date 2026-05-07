'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Building2, MapPin, Phone, Mail, Edit3, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ApiResponse, Facility } from '@/types';
import { FacilityForm } from '@/components/forms/FacilityForm';
import { useUpdateFacility } from '@/lib/hooks/useFacilities';
import { Button } from '@/components/ui/Button';

export default function MyFacilityPage() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const updateFacility = useUpdateFacility();

  // Fetch the facility associated with this admin
  const { data: facility, isLoading, refetch } = useQuery({
    queryKey: ['my-facility'],
    queryFn: async () => {
      // For this demo we'll assume the backend has an endpoint for this, or we just fetch all and filter
      const { data } = await api.get<ApiResponse<{ facilities: Facility[] }>>('/facilities');
      // Hack for demo: just return the first facility if it exists
      return data.data.facilities[0] || null;
    },
  });

  const handleSubmit = async (data: any) => {
    if (!facility) return;
    try {
      await updateFacility.mutateAsync({ id: facility.id, ...data });
      setIsEditing(false);
      refetch();
    } catch (error) {
      console.error("Failed to update facility:", error);
      alert("Failed to update facility. Please check your inputs.");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-12">Loading facility details...</div>;
  }

  if (!facility) {
    return (
      <div className="p-8 text-center text-gray-500">
        You have not been assigned to manage any facility yet. Please contact the Super Admin.
      </div>
    );
  }

  const initialData = {
    name: facility.name,
    type: facility.type,
    address: facility.address || '',
    phone: facility.phone || '',
    email: facility.email || '',
    province_id: facility.sector?.district?.province?.id,
    district_id: facility.sector?.district?.id,
    sector_id: facility.sectorId,
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">My Facility</h2>
          <p className="text-muted-foreground mt-1">View and manage your facility's profile.</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Edit3 className="w-4 h-4 mr-2" /> Edit Profile
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setIsEditing(false)}>
            <X className="w-4 h-4 mr-2" /> Cancel Editing
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="bg-[var(--med-primary)]/5 border-b">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white rounded-lg shadow-sm">
              <Building2 className="w-6 h-6 text-[var(--med-primary)]" />
            </div>
            <div>
              <CardTitle className="text-xl">{facility.name}</CardTitle>
              <p className="text-sm text-gray-500 capitalize mt-1">{facility.type.replace('_', ' ')}</p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-6">
          {isEditing ? (
            <FacilityForm 
              initialData={initialData}
              onSubmit={handleSubmit}
              isLoading={updateFacility.isPending}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-[var(--med-deep)] border-b pb-2">Contact Information</h3>
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                  <span>{facility.address || 'No address provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{facility.phone || 'No phone provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>{facility.email || 'No email provided'}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-[var(--med-deep)] border-b pb-2">Location Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 block mb-1">Province</span>
                    <span className="font-medium">{facility.location?.province || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">District</span>
                    <span className="font-medium">{facility.location?.district || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">Sector</span>
                    <span className="font-medium">{facility.location?.sector || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">Coordinates</span>
                    <span className="font-medium">{facility.latitude ? `${facility.latitude}, ${facility.longitude}` : 'Not set'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
