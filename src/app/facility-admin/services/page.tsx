'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ApiResponse, Facility } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useToggleFacilityService, useAddFacilityService, useRemoveFacilityService } from '@/lib/hooks/useFacilities';
import { useServices } from '@/lib/hooks/useLookups';
import { Plus, Trash2 } from 'lucide-react';

export default function FacilityServicesPage() {
  const toggleService = useToggleFacilityService();
  const addService = useAddFacilityService();
  const removeService = useRemoveFacilityService();
  
  const { data: allServices } = useServices();
  const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');

  const { data: facility, isLoading, refetch } = useQuery({
    queryKey: ['my-facility-services'],
    queryFn: async () => {
      // Demo: fetch first facility
      const { data } = await api.get<ApiResponse<{ facilities: Facility[] }>>('/facilities');
      return data.data.facilities[0] || null;
    },
  });

  if (isLoading) return <div className="p-8 text-center">Loading services...</div>;
  if (!facility) return <div className="p-8 text-center text-gray-500">No facility assigned.</div>;

  const handleToggle = async (serviceId: number) => {
    await toggleService.mutateAsync({ facilityId: facility.id, serviceId });
    refetch(); // Hack for demo
  };

  const handleAdd = async () => {
    if (!selectedServiceId) return;
    await addService.mutateAsync({ facilityId: facility.id, serviceId: Number(selectedServiceId) });
    setSelectedServiceId('');
    refetch(); // Hack for demo
  };

  const handleRemove = async (serviceId: number) => {
    if (confirm('Are you sure you want to completely remove this service from your facility?')) {
      await removeService.mutateAsync({ facilityId: facility.id, serviceId });
      refetch(); // Hack for demo
    }
  };

  // Filter out services that are already added
  const availableServices = allServices?.filter(s => !facility.services?.some(fs => fs.serviceId === s.id)) || [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Manage Services</h2>
        <p className="text-muted-foreground mt-1">Update which services are currently available at your facility.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Assigned Services</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {facility.services?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                        No services have been assigned to this facility.
                      </TableCell>
                    </TableRow>
                  ) : (
                    facility.services?.map((fs) => (
                      <TableRow key={fs.id}>
                        <TableCell>
                          <div className="font-medium">{fs.service?.name}</div>
                          <div className="text-xs text-gray-500">{fs.service?.category}</div>
                        </TableCell>
                        <TableCell>
                          {fs.isAvailable ? (
                            <Badge variant="success">Available</Badge>
                          ) : (
                            <Badge variant="error">Temporarily Unavailable</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleToggle(fs.serviceId)}
                              isLoading={toggleService.isPending}
                            >
                              {fs.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleRemove(fs.serviceId)}
                              isLoading={removeService.isPending}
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
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add New Service</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-500">
                Select a service from the system catalog to add it to your facility.
              </p>
              <div className="space-y-3">
                <Select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value ? Number(e.target.value) : '')}
                  options={[
                    { value: '', label: 'Select a service...' },
                    ...availableServices.map(s => ({ value: s.id, label: s.name }))
                  ]}
                />
                <Button 
                  className="w-full" 
                  onClick={handleAdd}
                  disabled={!selectedServiceId}
                  isLoading={addService.isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Service
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
