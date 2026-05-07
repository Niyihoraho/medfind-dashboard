'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ApiResponse, Facility } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useAddFacilityInsurance, useRemoveFacilityInsurance } from '@/lib/hooks/useFacilities';
import { useInsuranceSchemes } from '@/lib/hooks/useLookups';
import { Plus, Trash2, ShieldCheck } from 'lucide-react';

export default function FacilityInsurancesPage() {
  const addInsurance = useAddFacilityInsurance();
  const removeInsurance = useRemoveFacilityInsurance();
  
  const { data: allInsurances } = useInsuranceSchemes();
  const [selectedInsuranceId, setSelectedInsuranceId] = useState<number | ''>('');

  const { data: facility, isLoading, refetch } = useQuery({
    queryKey: ['my-facility-insurances'],
    queryFn: async () => {
      // Demo: fetch first facility
      const { data } = await api.get<ApiResponse<{ facilities: Facility[] }>>('/facilities');
      return data.data.facilities[0] || null;
    },
  });

  if (isLoading) return <div className="p-8 text-center">Loading insurances...</div>;
  if (!facility) return <div className="p-8 text-center text-gray-500">No facility assigned.</div>;

  const handleAdd = async () => {
    if (!selectedInsuranceId) return;
    await addInsurance.mutateAsync({ facilityId: facility.id, insuranceId: Number(selectedInsuranceId) });
    setSelectedInsuranceId('');
    refetch(); // Hack for demo
  };

  const handleRemove = async (insuranceId: number) => {
    if (confirm('Are you sure you want to stop accepting this insurance at your facility?')) {
      await removeInsurance.mutateAsync({ facilityId: facility.id, insuranceId });
      refetch(); // Hack for demo
    }
  };

  // Filter out insurances that are already added
  const availableInsurances = allInsurances?.filter(i => !facility.insurances?.some(fi => fi.insuranceId === i.id)) || [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--med-deep)]">Manage Insurances</h2>
        <p className="text-muted-foreground mt-1">Manage the health insurance schemes accepted at your facility.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Accepted Insurances</CardTitle>
            </CardHeader>
            <CardContent>
              {facility.insurances?.length === 0 ? (
                <div className="text-center py-12 text-gray-500 border border-dashed rounded-lg">
                  <ShieldCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  No insurances are currently accepted at this facility.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {facility.insurances?.map((fi) => (
                    <div key={fi.id} className="flex items-center justify-between p-4 border border-[rgba(76,118,59,0.15)] rounded-[12px] bg-white shadow-sm hover:shadow-md transition-shadow">
                      <div>
                        <div className="font-semibold text-[var(--med-deep)]">{fi.insurance?.name}</div>
                        <Badge variant="outline" className="mt-1 capitalize text-xs">
                          {fi.insurance?.type}
                        </Badge>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 shrink-0"
                        onClick={() => handleRemove(fi.insuranceId)}
                        isLoading={removeInsurance.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add Insurance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-500">
                Select an insurance provider from the system catalog to mark it as accepted.
              </p>
              <div className="space-y-3">
                <Select
                  value={selectedInsuranceId}
                  onChange={(e) => setSelectedInsuranceId(e.target.value ? Number(e.target.value) : '')}
                  options={[
                    { value: '', label: 'Select an insurance...' },
                    ...availableInsurances.map(i => ({ value: i.id, label: `${i.name} (${i.type})` }))
                  ]}
                />
                <Button 
                  className="w-full bg-[var(--med-primary)] text-white hover:bg-[var(--med-primary)]/90" 
                  onClick={handleAdd}
                  disabled={!selectedInsuranceId}
                  isLoading={addInsurance.isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Accept Insurance
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
