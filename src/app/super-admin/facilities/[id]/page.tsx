'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FacilityForm } from '@/components/forms/FacilityForm';
import { useFacility, useUpdateFacility, useVerifyFacility, useAddFacilityService, useRemoveFacilityService, useAddFacilityInsurance, useRemoveFacilityInsurance } from '@/lib/hooks/useFacilities';
import { useServices, useInsuranceSchemes } from '@/lib/hooks/useLookups';
import { useFacilityAdmins, useAssignFacilityAdmin, useRemoveFacilityAdmin, useUsers } from '@/lib/hooks/useAdmin';
import { C } from '@/lib/theme';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Select } from '@/components/ui/Select';
import { ShieldCheck, ShieldAlert, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';

export default function EditFacilityPage() {
  const params = useParams();
  const id = Number(params.id);
  const router = useRouter();
  
  const { data: facility, isLoading: isLoadingFacility } = useFacility(id);
  const updateFacility = useUpdateFacility();
  const verifyFacility = useVerifyFacility();
  
  const { data: admins, isLoading: isLoadingAdmins } = useFacilityAdmins(id);
  const assignAdmin = useAssignFacilityAdmin();
  const removeAdmin = useRemoveFacilityAdmin();
  
  const { data: allUsers } = useUsers();
  const { data: allServices } = useServices();
  const { data: allInsurances } = useInsuranceSchemes();
  
  const addService = useAddFacilityService();
  const removeService = useRemoveFacilityService();
  const addInsurance = useAddFacilityInsurance();
  const removeInsurance = useRemoveFacilityInsurance();
  
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');
  const [selectedInsuranceId, setSelectedInsuranceId] = useState<number | ''>('');
  const [adminToRemove, setAdminToRemove] = useState<number | null>(null);
  const [serviceToRemove, setServiceToRemove] = useState<number | null>(null);
  const [insuranceToRemove, setInsuranceToRemove] = useState<number | null>(null);

  const handleSubmit = async (data: any) => {
    try {
      await updateFacility.mutateAsync({ id, ...data });
      router.push('/super-admin/facilities');
    } catch (error) {
      console.error("Failed to update facility:", error);
      alert("Failed to update facility. Please check your inputs.");
    }
  };

  const handleVerify = () => {
    verifyFacility.mutate(id);
  };

  const handleAssignAdmin = () => {
    if (!selectedUserId) return;
    assignAdmin.mutate({ facilityId: id, userId: Number(selectedUserId) }, {
      onSuccess: () => setSelectedUserId('')
    });
  };

  const handleRemoveAdmin = () => {
    if (adminToRemove) {
      removeAdmin.mutate({ facilityId: id, userId: adminToRemove }, {
        onSuccess: () => setAdminToRemove(null)
      });
    }
  };

  const handleAddService = () => {
    if (!selectedServiceId) return;
    addService.mutate({ facilityId: id, serviceId: Number(selectedServiceId) }, {
      onSuccess: () => setSelectedServiceId('')
    });
  };

  const handleRemoveService = () => {
    if (serviceToRemove) {
      removeService.mutate({ facilityId: id, serviceId: serviceToRemove }, {
        onSuccess: () => setServiceToRemove(null)
      });
    }
  };

  const handleAddInsurance = () => {
    if (!selectedInsuranceId) return;
    const insuranceId = Number(selectedInsuranceId);
    addInsurance.mutate({ facilityId: id, insuranceId }, {
      onSuccess: () => {
        setSelectedInsuranceId('');
        alert("Insurance added successfully to this facility.");
      },
      onError: (err: any) => {
        alert("Failed to add insurance: " + (err.response?.data?.error || err.message));
      }
    });
  };

  const handleRemoveInsurance = () => {
    if (insuranceToRemove) {
      removeInsurance.mutate({ facilityId: id, insuranceId: insuranceToRemove }, {
        onSuccess: () => {
          setInsuranceToRemove(null);
          alert("Insurance removed successfully.");
        }
      });
    }
  };

  if (isLoadingFacility) {
    return <div className="flex justify-center mt-10 text-gray-500">Loading facility data...</div>;
  }

  if (!facility) {
    return <div className="flex justify-center mt-10 text-red-500">Facility not found.</div>;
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

  // Filter users to only those who are facility_admins and not already assigned here
  const availableAdmins = allUsers?.filter(u => 
    u.role === 'facility_admin' && 
    !admins?.some(a => a.userId === u.id)
  ) || [];

  return (
    <div className="flex flex-col gap-6 max-w-[900px] mx-auto pb-12">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[var(--med-deep)]">Edit Facility</h1>
            {facility.isVerified ? (
              <Badge variant="success"><ShieldCheck className="w-3 h-3 mr-1"/> Verified</Badge>
            ) : (
              <Badge variant="warning"><ShieldAlert className="w-3 h-3 mr-1"/> Unverified</Badge>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">Update information for {facility.name}.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleVerify}
            isLoading={verifyFacility.isPending}
            className={facility.isVerified ? 'text-orange-600 border-orange-200 hover:bg-orange-50' : 'text-green-600 border-green-200 hover:bg-green-50'}
          >
            {facility.isVerified ? 'Revoke Verification' : 'Verify Facility'}
          </Button>
          <Link href="/super-admin/facilities">
            <Button variant="outline">Back to List</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Facility Details</CardTitle>
            </CardHeader>
            <CardContent>
              <FacilityForm 
                initialData={initialData}
                onSubmit={handleSubmit} 
                isLoading={updateFacility.isPending} 
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Admins */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Facility Admins</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-3">
                {isLoadingAdmins ? (
                  <div className="text-sm text-gray-500">Loading admins...</div>
                ) : admins?.length === 0 ? (
                  <div className="text-sm text-gray-500 italic">No admins assigned.</div>
                ) : (
                  admins?.map(admin => (
                    <div key={admin.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{admin.user?.fullName}</p>
                        <p className="text-xs text-gray-500">{admin.user?.email}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-red-500 hover:bg-red-50"
                        onClick={() => setAdminToRemove(admin.userId)}
                        isLoading={removeAdmin.isPending && adminToRemove === admin.userId}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="text-xs font-medium text-gray-500 mb-2 block">Assign New Admin</label>
                <div className="flex flex-col gap-2">
                  <Select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : '')}
                    options={[
                      { value: '', label: 'Select a facility admin...' },
                      ...availableAdmins.map(u => ({ value: u.id, label: u.fullName }))
                    ]}
                  />
                  <Button 
                    size="sm" 
                    onClick={handleAssignAdmin} 
                    disabled={!selectedUserId}
                    isLoading={assignAdmin.isPending}
                    className="w-full"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Assign Admin
                  </Button>
                </div>
              </div>
              
            </CardContent>
          </Card>

          {/* Sidebar: Services */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Medical Services</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="flex flex-wrap gap-2">
                {facility.services?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No services assigned yet.</p>
                ) : (
                  facility.services?.map(fs => (
                    <div key={fs.serviceId} className="group relative">
                      <Badge variant="outline" className="pr-7 py-1.5 bg-green-50/30 border-green-100 text-[var(--med-deep)]">
                        {fs.service?.name}
                      </Badge>
                      <button 
                        onClick={() => setServiceToRemove(Number(fs.serviceId))}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded-full hover:bg-red-100 text-red-500 transition-colors"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="text-xs font-medium text-gray-500 mb-2 block">Add Service</label>
                <div className="flex flex-col gap-2">
                  <Select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value ? Number(e.target.value) : '')}
                    options={[
                      { value: '', label: 'Select service...' },
                      ...(allServices?.filter(s => !facility.services?.some(fs => fs.serviceId === s.id)).map(s => ({ value: s.id, label: s.name })) || [])
                    ]}
                  />
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={handleAddService} 
                    disabled={!selectedServiceId}
                    isLoading={addService.isPending}
                    className="w-full text-[var(--med-primary)] border-[var(--med-primary)]/30 hover:bg-[var(--med-primary)]/5"
                  >
                    Add Service
                  </Button>
                </div>
              </div>
              
            </CardContent>
          </Card>

          {/* Sidebar: Insurances */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Accepted Insurances</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {facility.organizationId ? (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100/50 space-y-3">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-xs text-amber-900 font-semibold leading-tight">Managed by Organization</p>
                      <p className="text-[11px] text-amber-800/80 mt-1">
                        This facility is part of <strong>{facility.organization?.name}</strong>. 
                        Accepted insurances are controlled at the network level.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-amber-200/30">
                    {facility.insurances?.map(fi => (
                      <Badge key={fi.insuranceId} variant="outline" className="bg-white/50 border-amber-200 text-amber-900 text-[10px]">
                        {fi.insurance?.name}
                      </Badge>
                    ))}
                    {facility.insurances?.length === 0 && <span className="text-[10px] italic text-amber-700/60">No network insurances set.</span>}
                  </div>

                  <Link href="/super-admin/organizations" className="flex items-center text-[10px] font-bold text-amber-700 uppercase tracking-wider hover:underline">
                    Organization Settings &rarr;
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {facility.insurances?.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">No insurance schemes assigned yet.</p>
                    ) : (
                      facility.insurances?.map(fi => (
                        <div key={fi.insuranceId} className="group relative">
                          <Badge variant="outline" className="pr-7 py-1.5 bg-blue-50/30 border-blue-100 text-[var(--med-deep)]">
                            {fi.insurance?.name}
                          </Badge>
                          <button 
                            onClick={() => setInsuranceToRemove(Number(fi.insuranceId))}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded-full hover:bg-red-100 text-red-500 transition-colors"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <label className="text-xs font-medium text-gray-500 mb-2 block">Add Insurance</label>
                    <div className="flex flex-col gap-2">
                      <Select
                        value={selectedInsuranceId}
                        onChange={(e) => setSelectedInsuranceId(e.target.value ? Number(e.target.value) : '')}
                        options={[
                          { value: '', label: 'Select insurance...' },
                          ...(allInsurances?.filter(ins => !facility.insurances?.some(fi => fi.insuranceId === ins.id)).map(ins => ({ value: ins.id, label: ins.name })) || [])
                        ]}
                      />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={handleAddInsurance} 
                        disabled={!selectedInsuranceId}
                        isLoading={addInsurance.isPending}
                        className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
                      >
                        Add Insurance
                      </Button>
                    </div>
                  </div>
                </>
              )}
              
            </CardContent>
          </Card>
        </div>
      </div>
      
      <ConfirmModal 
        isOpen={!!adminToRemove}
        onClose={() => setAdminToRemove(null)}
        onConfirm={handleRemoveAdmin}
        isLoading={removeAdmin.isPending}
        title="Remove Admin"
        description="Are you sure you want to remove this administrator from the facility? They will lose access to manage it."
      />

      <ConfirmModal 
        isOpen={!!serviceToRemove}
        onClose={() => setServiceToRemove(null)}
        onConfirm={handleRemoveService}
        isLoading={removeService.isPending}
        title="Remove Service"
        description="Are you sure you want to remove this service from the facility? Users will no longer find this facility when searching for this service."
      />

      <ConfirmModal 
        isOpen={!!insuranceToRemove}
        onClose={() => setInsuranceToRemove(null)}
        onConfirm={handleRemoveInsurance}
        isLoading={removeInsurance.isPending}
        title="Remove Insurance"
        description="Are you sure you want to remove this insurance scheme? Users with this insurance will no longer see this facility as an accepted provider."
      />
    </div>
  );
}
