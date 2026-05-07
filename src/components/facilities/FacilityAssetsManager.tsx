'use client';

import { useState } from 'react';
import { useFacility, useServices, useInsuranceSchemes } from '@/lib/hooks';
import { 
  useAdminAddFacilityService, 
  useAdminRemoveFacilityService, 
  useAdminAddFacilityInsurance, 
  useAdminRemoveFacilityInsurance 
} from '@/lib/hooks/useAdmin';
import { Button } from '@/components/ui/Button';
import { Trash2, Plus, ShieldPlus, ShieldCheck, Activity, Info } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { cn } from '@/lib/utils';

export function FacilityAssetsManager({ facilityId }: { facilityId: number }) {
  const [activeTab, setActiveTab] = useState<'services' | 'insurances'>('services');
  
  const { data: facility, isLoading: isFacilityLoading } = useFacility(facilityId);
  const { data: services, isLoading: isServicesLoading } = useServices();
  const { data: insurances, isLoading: isInsurancesLoading } = useInsuranceSchemes();

  const addService = useAdminAddFacilityService();
  const removeService = useAdminRemoveFacilityService();
  const addInsurance = useAdminAddFacilityInsurance();
  const removeInsurance = useAdminRemoveFacilityInsurance();

  const [selectedService, setSelectedService] = useState('');
  const [selectedInsurance, setSelectedInsurance] = useState('');
  const [itemToRemove, setItemToRemove] = useState<{ id: number, type: 'service' | 'insurance' } | null>(null);

  if (isFacilityLoading) return <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">Loading facility data...</div>;
  if (!facility) return <div className="p-8 text-center text-sm text-red-500 bg-red-50 rounded-lg">Facility not found. Please try again.</div>;

  const currentServiceIds = facility.services?.map((s: any) => s.service.id) || [];
  const availableServices = services?.filter((s: any) => !currentServiceIds.includes(s.id)) || [];

  const currentInsuranceIds = facility.insurances?.map((i: any) => i.insurance.id) || [];
  const availableInsurances = insurances?.filter((i: any) => !currentInsuranceIds.includes(i.id)) || [];

  const handleRemove = () => {
    if (!itemToRemove) return;
    if (itemToRemove.type === 'service') {
      removeService.mutate({ id: facilityId, serviceId: itemToRemove.id }, {
        onSuccess: () => setItemToRemove(null)
      });
    } else {
      removeInsurance.mutate({ id: facilityId, insuranceId: itemToRemove.id }, {
        onSuccess: () => setItemToRemove(null)
      });
    }
  };

  const isOrgLinked = !!facility.organizationId && facility?.organization?.ownershipType === 'private';

  return (
    <div className="space-y-6">
      {/* Modern Tabs */}
      <div className="flex bg-[var(--med-surface)] p-1 rounded-lg border border-[rgba(76,118,59,0.1)]">
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-md transition-all duration-200 ${
            activeTab === 'services' 
              ? 'bg-white text-[var(--med-primary)] shadow-sm border border-[rgba(76,118,59,0.15)]' 
              : 'text-muted-foreground hover:text-[var(--med-deep)] hover:bg-[rgba(76,118,59,0.05)] transparent'
          }`}
          onClick={() => setActiveTab('services')}
        >
          <Activity className="w-4 h-4" />
          Clinical Services
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-md transition-all duration-200 ${
            activeTab === 'insurances' 
              ? 'bg-white text-[var(--med-primary)] shadow-sm border border-[rgba(76,118,59,0.15)]' 
              : 'text-muted-foreground hover:text-[var(--med-deep)] hover:bg-[rgba(76,118,59,0.05)] transparent'
          }`}
          onClick={() => setActiveTab('insurances')}
        >
          <ShieldCheck className="w-4 h-4" />
          Accepted Insurances
        </button>
      </div>

      {activeTab === 'services' && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white p-4 rounded-xl border border-[rgba(76,118,59,0.15)] shadow-sm">
            <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Add a New Service</label>
            <div className="flex gap-3">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="flex-1 h-11 rounded-lg border border-input bg-gray-50/50 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--med-primary)]/50 focus:border-[var(--med-primary)] transition-all disabled:opacity-50"
                disabled={isServicesLoading}
              >
                <option value="" disabled>Search or select a clinical service...</option>
                {availableServices.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <Button 
                onClick={() => {
                  if (!selectedService) return;
                  addService.mutate({ id: facilityId, serviceId: parseInt(selectedService) });
                  setSelectedService('');
                }} 
                disabled={!selectedService}
                className="h-11 px-6 shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Assign
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <ShieldPlus className="w-3.5 h-3.5" />
              Currently Assigned Services
              <Badge variant="secondary" className="ml-auto text-[10px] font-mono">{facility.services?.length || 0}</Badge>
            </h4>
            
            {facility.services?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                <Activity className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-500">No services assigned</p>
                <p className="text-xs text-gray-400 mt-1 text-center max-w-[250px]">Assign services using the dropdown above to indicate what this facility provides.</p>
              </div>
            ) : (
              <div className="grid gap-2">
                {facility.services?.map((fs: any) => (
                  <div key={fs.id} className="group flex justify-between items-center p-3.5 bg-white rounded-xl border border-[rgba(76,118,59,0.1)] shadow-sm hover:border-[var(--med-primary)]/40 hover:shadow-md transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                        <Activity className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-semibold text-[13px] text-[var(--med-deep)]">{fs.service.name}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                      onClick={() => setItemToRemove({ id: fs.service.id, type: 'service' })}
                      title="Remove Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'insurances' && (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {isOrgLinked && (
            <div className="flex items-start gap-3 p-4 bg-blue-50/80 rounded-xl border border-blue-100">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="text-sm font-bold text-blue-900 mb-1">Inherited Insurance Policies</h5>
                <p className="text-xs text-blue-800 leading-relaxed">
                  This facility belongs to a private network organization. Its insurances are inherited directly from the organization's global settings to ensure consistency.
                </p>
              </div>
            </div>
          )}
          
          <div className={cn(
            "bg-white p-4 rounded-xl border border-[rgba(76,118,59,0.15)] shadow-sm transition-all",
            isOrgLinked ? "opacity-50 grayscale pointer-events-none" : ""
          )}>
            <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Add a New Insurance Scheme</label>
            <div className="flex gap-3">
              <select
                value={selectedInsurance}
                onChange={(e) => setSelectedInsurance(e.target.value)}
                className="flex-1 h-11 rounded-lg border border-input bg-gray-50/50 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--med-primary)]/50 focus:border-[var(--med-primary)] transition-all disabled:opacity-50"
                disabled={isInsurancesLoading || isOrgLinked}
              >
                <option value="" disabled>Search or select an insurance scheme...</option>
                {availableInsurances.map((i: any) => (
                  <option key={i.id} value={i.id}>{i.name} ({i.type})</option>
                ))}
              </select>
              <Button 
                onClick={() => {
                  if (!selectedInsurance) return;
                  addInsurance.mutate({ id: facilityId, insuranceId: parseInt(selectedInsurance) });
                  setSelectedInsurance('');
                }} 
                disabled={!selectedInsurance || isOrgLinked}
                className="h-11 px-6 shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Assign
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Accepted Insurances {isOrgLinked && <Badge variant="outline" className="text-[9px] ml-2">Inherited</Badge>}
              <Badge variant="secondary" className="ml-auto text-[10px] font-mono">{facility.insurances?.length || 0}</Badge>
            </h4>
            
            {facility.insurances?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                <ShieldCheck className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-500">No insurances assigned</p>
                <p className="text-xs text-gray-400 mt-1 text-center max-w-[250px]">Assign accepted insurances to help patients find you.</p>
              </div>
            ) : (
              <div className="grid gap-2">
                {facility.insurances?.map((fi: any) => (
                  <div key={fi.id} className="group flex justify-between items-center p-3.5 bg-white rounded-xl border border-[rgba(76,118,59,0.1)] shadow-sm hover:border-[var(--med-primary)]/40 hover:shadow-md transition-all">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center border shadow-sm",
                        fi.insurance.type === 'public' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-purple-50 border-purple-100 text-purple-600'
                      )}>
                        <ShieldCheck className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[13px] text-[var(--med-deep)]">{fi.insurance.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{fi.insurance.type}</span>
                      </div>
                    </div>
                    {!isOrgLinked && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                        onClick={() => setItemToRemove({ id: fi.insurance.id, type: 'insurance' })}
                        title="Remove Insurance"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <ConfirmModal 
        isOpen={!!itemToRemove}
        onClose={() => setItemToRemove(null)}
        onConfirm={handleRemove}
        isLoading={removeService.isPending || removeInsurance.isPending}
        title={itemToRemove?.type === 'service' ? 'Remove Service' : 'Remove Insurance'}
        description={`Are you sure you want to remove this ${itemToRemove?.type} from the facility? Patients will no longer see this as an offered service.`}
      />
    </div>
  );
}
