'use client';

import { useRouter } from 'next/navigation';
import { FacilityForm } from '@/components/forms/FacilityForm';
import { useCreateFacility } from '@/lib/hooks/useFacilities';
import { C } from '@/lib/theme';
import Link from 'next/link';

export default function NewFacilityPage() {
  const router = useRouter();
  const createFacility = useCreateFacility();

  const handleSubmit = async (data: any) => {
    try {
      await createFacility.mutateAsync(data);
      router.push('/super-admin/facilities');
    } catch (error) {
      console.error("Failed to create facility:", error);
      alert("Failed to create facility. Please check your inputs.");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, color: C.text, margin: 0 }}>Add New Facility</h1>
          <p style={{ fontSize: '14px', color: C.textSub, marginTop: '4px' }}>Register a new healthcare facility in the system.</p>
        </div>
        <Link href="/super-admin/facilities" style={{
          textDecoration: 'none',
          color: C.muted,
          fontSize: '14px',
          fontWeight: 500,
          border: `1px solid ${C.muted}50`,
          padding: '8px 16px',
          borderRadius: '8px',
          background: C.white,
        }}>
          Cancel
        </Link>
      </div>

      {/* Form Container */}
      <div style={{
        background: C.white,
        borderRadius: '14px',
        border: `1px solid rgba(76,118,59,0.15)`,
        padding: '24px',
      }}>
        <FacilityForm 
          onSubmit={handleSubmit} 
          isLoading={createFacility.isPending} 
        />
      </div>

    </div>
  );
}
