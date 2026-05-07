// ─── ADMIN HOOKS ─────────────────────────────────────────────────
// React Query hooks for super admin operations.

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ApiResponse, User, FacilityAdminEntry, Organization, Service, Province, District, Sector } from '@/types';

export function useUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<User[]>>('/admin/users');
      return data.data;
    },
    staleTime: 30_000,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, role }: { id: number; role: string }) => {
      const { data } = await api.patch<ApiResponse<User>>(`/admin/users/${id}/role`, { role });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

export function useFacilityAdmins(facilityId: number | undefined) {
  return useQuery({
    queryKey: ['admin', 'facilityAdmins', facilityId],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<FacilityAdminEntry[]>>(`/admin/facilities/${facilityId}/admins`);
      return data.data;
    },
    enabled: !!facilityId,
    staleTime: 30_000,
  });
}

export function useAssignFacilityAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ facilityId, userId, role }: { facilityId: number; userId: number; role?: string }) => {
      const { data } = await api.post(`/admin/facilities/${facilityId}/admins`, {
        user_id: userId,
        role: role || 'editor',
      });
      return data.data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'facilityAdmins', vars.facilityId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

export function useRemoveFacilityAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ facilityId, userId }: { facilityId: number; userId: number }) => {
      await api.delete(`/admin/facilities/${facilityId}/admins/${userId}`);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'facilityAdmins', vars.facilityId] });
    },
  });
}

// ─── USER CREATION & DELETION ─────────────────────────────────────

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<User>>('/admin/users', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

// ─── ORGANIZATION HOOKS ───────────────────────────────────────────

export function useOrganizations() {
  return useQuery({
    queryKey: ['admin', 'organizations'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Organization[]>>('/admin/organizations');
      return data.data;
    },
    staleTime: 60_000,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<Organization>>('/admin/organizations', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: number } & any) => {
      const { data } = await api.put<ApiResponse<Organization>>(`/admin/organizations/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
  });
}

export function useDeleteOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/organizations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
  });
}

export function useAddOrganizationInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, insuranceId }: { id: number; insuranceId: number }) => {
      const { data } = await api.post(`/admin/organizations/${id}/insurances`, {
        insurance_id: insuranceId,
      });
      return data.data;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['admin', 'organizations'] });
      const previousOrgs = queryClient.getQueryData(['admin', 'organizations']);
      return { previousOrgs };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
    onError: (err, _, context: any) => {
      if (context?.previousOrgs) {
        queryClient.setQueryData(['admin', 'organizations'], context.previousOrgs);
      }
    },
  });
}

export function useRemoveOrganizationInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, insuranceId }: { id: number; insuranceId: number }) => {
      await api.delete(`/admin/organizations/${id}/insurances/${insuranceId}`);
    },
    onMutate: async ({ id, insuranceId }) => {
      await queryClient.cancelQueries({ queryKey: ['admin', 'organizations'] });
      const previousOrgs: any = queryClient.getQueryData(['admin', 'organizations']);
      
      if (previousOrgs) {
        queryClient.setQueryData(['admin', 'organizations'], previousOrgs.map((org: any) => {
          if (org.id === id) {
            return {
              ...org,
              insurances: org.insurances.filter((i: any) => i.insuranceId !== insuranceId)
            };
          }
          return org;
        }));
      }
      
      return { previousOrgs };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organizations'] });
    },
    onError: (err, _, context: any) => {
      if (context?.previousOrgs) {
        queryClient.setQueryData(['admin', 'organizations'], context.previousOrgs);
      }
    },
  });
}

// ─── FACILITY ASSETS HOOKS ────────────────────────────────────────

export function useAdminAddFacilityService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, serviceId }: { id: number; serviceId: number }) => {
      const { data } = await api.post(`/admin/facilities/${id}/services`, {
        service_id: serviceId,
      });
      return data.data;
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['facility', id] });
      const previousFacility = queryClient.getQueryData(['facility', id]);
      return { previousFacility };
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      queryClient.invalidateQueries({ queryKey: ['facility', id] });
    },
    onError: (err, { id }, context: any) => {
      if (context?.previousFacility) {
        queryClient.setQueryData(['facility', id], context.previousFacility);
      }
    },
  });
}

export function useAdminRemoveFacilityService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, serviceId }: { id: number; serviceId: number }) => {
      await api.delete(`/admin/facilities/${id}/services/${serviceId}`);
    },
    onMutate: async ({ id, serviceId }) => {
      await queryClient.cancelQueries({ queryKey: ['facility', id] });
      const previousFacility: any = queryClient.getQueryData(['facility', id]);
      
      if (previousFacility) {
        queryClient.setQueryData(['facility', id], {
          ...previousFacility,
          services: previousFacility.services.filter((s: any) => s.service.id !== serviceId)
        });
      }
      
      return { previousFacility };
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      queryClient.invalidateQueries({ queryKey: ['facility', id] });
    },
    onError: (err, { id }, context: any) => {
      if (context?.previousFacility) {
        queryClient.setQueryData(['facility', id], context.previousFacility);
      }
    },
  });
}

export function useAdminAddFacilityInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, insuranceId }: { id: number; insuranceId: number }) => {
      const { data } = await api.post(`/admin/facilities/${id}/insurances`, {
        insurance_id: insuranceId,
      });
      return data.data;
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['facility', id] });
      const previousFacility = queryClient.getQueryData(['facility', id]);
      return { previousFacility };
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      queryClient.invalidateQueries({ queryKey: ['facility', id] });
    },
    onError: (err, { id }, context: any) => {
      if (context?.previousFacility) {
        queryClient.setQueryData(['facility', id], context.previousFacility);
      }
    },
  });
}

export function useAdminRemoveFacilityInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, insuranceId }: { id: number; insuranceId: number }) => {
      await api.delete(`/admin/facilities/${id}/insurances/${insuranceId}`);
    },
    onMutate: async ({ id, insuranceId }) => {
      await queryClient.cancelQueries({ queryKey: ['facility', id] });
      const previousFacility: any = queryClient.getQueryData(['facility', id]);
      
      if (previousFacility) {
        queryClient.setQueryData(['facility', id], {
          ...previousFacility,
          insurances: previousFacility.insurances.filter((i: any) => i.insurance.id !== insuranceId)
        });
      }
      
      return { previousFacility };
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['facilities'] });
      queryClient.invalidateQueries({ queryKey: ['facility', id] });
    },
    onError: (err, { id }, context: any) => {
      if (context?.previousFacility) {
        queryClient.setQueryData(['facility', id], context.previousFacility);
      }
    },
  });
}

// ─── SERVICE HOOKS ────────────────────────────────────────────────

export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<Service>>('/admin/services', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: number } & any) => {
      const { data } = await api.put<ApiResponse<Service>>(`/admin/services/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

// ─── INSURANCE HOOKS ──────────────────────────────────────────────

export function useCreateInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<any>>('/admin/insurances', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insuranceSchemes'] });
    },
  });
}

export function useUpdateInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: number } & any) => {
      const { data } = await api.put<ApiResponse<any>>(`/admin/insurances/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insuranceSchemes'] });
    },
  });
}

export function useDeleteInsurance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/insurances/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insuranceSchemes'] });
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<{
        facilities: number;
        users: number;
        organizations: number;
        services: number;
        pendingVerification: number;
      }>>('/admin/stats');
      return data.data;
    },
    staleTime: 60_000,
  });
}

// ─── LOCATION HOOKS ───────────────────────────────────────────────

export function useCreateProvince() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<Province>>('/admin/provinces', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provinces'] });
    },
  });
}

export function useDeleteProvince() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/provinces/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provinces'] });
    },
  });
}

export function useCreateDistrict() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<District>>('/admin/districts', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['districts'] });
    },
  });
}

export function useDeleteDistrict() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/districts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['districts'] });
    },
  });
}

export function useCreateSector() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post<ApiResponse<Sector>>('/admin/sectors', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sectors'] });
    },
  });
}

export function useDeleteSector() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/sectors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sectors'] });
    },
  });
}
