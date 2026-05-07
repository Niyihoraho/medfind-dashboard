'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { C } from '@/lib/theme';
import { useProvinces, useDistricts, useSectors, useCells, useVillages } from '@/lib/hooks/useLocations';
import { useOrganizations } from '@/lib/hooks/useAdmin';
import { LocationPicker } from '@/components/map/LocationPicker';
import { Navigation2 } from 'lucide-react';

// Zod schema for form validation
const facilitySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(191),
  type: z.enum(['hospital', 'health_center', 'clinic', 'dispensary', 'polyclinic'], {
    error: "Please select a facility type",
  }),
  address: z.string().optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  province_id: z.coerce.number().positive("Please select a province"),
  district_id: z.coerce.number().positive("Please select a district"),
  sector_id: z.coerce.number().positive("Please select a sector"),
  cell_id: z.coerce.number().optional().nullable(),
  village_id: z.coerce.number().optional().nullable(),
  phone: z.string().max(20).optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal('')),
  category: z.enum(['public', 'private', 'ngo']).default('public'),
  organization_id: z.coerce.number().optional().nullable(),
  isPartner: z.boolean().default(false),
  imageUrl: z.any().optional(),
});

type FacilityFormData = z.infer<typeof facilitySchema>;

interface FacilityFormProps {
  initialData?: Partial<FacilityFormData>;
  onSubmit: (data: FacilityFormData) => void;
  isLoading?: boolean;
}

export function FacilityForm({ initialData, onSubmit, isLoading }: FacilityFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FacilityFormData>({
    resolver: zodResolver(facilitySchema) as any,
    defaultValues: initialData || {
      name: '',
      address: '',
      phone: '',
      email: '',
      latitude: null,
      longitude: null,
      cell_id: null,
      village_id: null,
      isPartner: false,
      imageUrl: '',
    },
  });

  const onFormSubmit: SubmitHandler<FacilityFormData> = (data) => {
    onSubmit(data);
  };

  const selectedProvinceId = watch('province_id');
  const selectedDistrictId = watch('district_id');
  const selectedSectorId = watch('sector_id');
  const selectedCellId = watch('cell_id');

  const { data: provinces, isLoading: loadingProvinces } = useProvinces();
  const { data: districts, isLoading: loadingDistricts } = useDistricts(selectedProvinceId);
  const { data: sectors, isLoading: loadingSectors } = useSectors(selectedDistrictId);
  const { data: cells, isLoading: loadingCells } = useCells(selectedSectorId);
  const { data: villages, isLoading: loadingVillages } = useVillages(selectedCellId || undefined);
  const { data: organizations } = useOrganizations();

  const currentLat = watch('latitude');
  const currentLng = watch('longitude');
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const handleGetLocation = () => {
    setIsGettingLocation(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setValue('latitude', position.coords.latitude);
          setValue('longitude', position.coords.longitude);
          setIsGettingLocation(false);
        },
        (error) => {
          console.error("Error getting location", error);
          alert("Could not get your location.");
          setIsGettingLocation(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsGettingLocation(false);
    }
  };

  // Reset dependent fields when parent changes
  useEffect(() => {
    if (!initialData || selectedProvinceId !== initialData.province_id) {
      setValue('district_id', 0);
      setValue('sector_id', 0);
      setValue('cell_id', 0);
      setValue('village_id', 0);
    }
  }, [selectedProvinceId, setValue, initialData]);

  useEffect(() => {
    if (!initialData || selectedDistrictId !== initialData.district_id) {
      setValue('sector_id', 0);
      setValue('cell_id', 0);
      setValue('village_id', 0);
    }
  }, [selectedDistrictId, setValue, initialData]);

  useEffect(() => {
    if (!initialData || selectedSectorId !== initialData.sector_id) {
      setValue('cell_id', 0);
      setValue('village_id', 0);
    }
  }, [selectedSectorId, setValue, initialData]);

  useEffect(() => {
    if (!initialData || selectedCellId !== initialData.cell_id) {
      setValue('village_id', 0);
    }
  }, [selectedCellId, setValue, initialData]);

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    border: `1px solid ${C.muted}50`,
    fontSize: '14px',
    color: C.text,
    background: C.white,
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 500,
    color: C.textSub,
    marginBottom: '6px',
  };

  const errorStyle = {
    color: C.red,
    fontSize: '12px',
    marginTop: '4px',
    display: 'block',
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Name */}
        <div>
          <label style={labelStyle}>Facility Name *</label>
          <input
            {...register('name')}
            placeholder="e.g. Kigali Central Hospital"
            style={inputStyle}
          />
          {errors.name && <span style={errorStyle}>{errors.name.message}</span>}
        </div>

        {/* Type */}
        <div>
          <label style={labelStyle}>Facility Type *</label>
          <select {...register('type')} style={inputStyle}>
            <option value="">Select type...</option>
            <option value="hospital">Hospital</option>
            <option value="health_center">Health Center</option>
            <option value="clinic">Clinic</option>
            <option value="dispensary">Dispensary</option>
            <option value="polyclinic">Polyclinic</option>
          </select>
          {errors.type && <span style={errorStyle}>{errors.type.message}</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Category */}
        <div>
          <label style={labelStyle}>Category (Ownership) *</label>
          <select {...register('category')} style={inputStyle}>
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="ngo">NGO</option>
          </select>
          {errors.category && <span style={errorStyle}>{errors.category.message}</span>}
        </div>

        {/* Organization */}
        <div>
          <label style={labelStyle}>Parent Organization (Optional)</label>
          <select {...register('organization_id')} style={inputStyle}>
            <option value="">choose the option</option>
            {organizations?.map(org => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
          {errors.organization_id && <span style={errorStyle}>{errors.organization_id.message}</span>}
        </div>
      </div>

      {/* Location Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', background: C.surface, padding: '16px', borderRadius: '12px', border: `1px solid ${C.muted}20` }}>
        {/* Province */}
        <div>
          <label style={labelStyle}>Province *</label>
          <select {...register('province_id')} style={inputStyle} disabled={loadingProvinces}>
            <option value="0">Select Province...</option>
            {provinces?.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {errors.province_id && <span style={errorStyle}>{errors.province_id.message}</span>}
        </div>

        {/* District */}
        <div>
          <label style={labelStyle}>District *</label>
          <select {...register('district_id')} style={inputStyle} disabled={!selectedProvinceId || loadingDistricts}>
            <option value="0">Select District...</option>
            {districts?.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          {errors.district_id && <span style={errorStyle}>{errors.district_id.message}</span>}
        </div>

        {/* Sector */}
        <div>
          <label style={labelStyle}>Sector *</label>
          <select {...register('sector_id')} style={inputStyle} disabled={!selectedDistrictId || loadingSectors}>
            <option value="0">Select Sector...</option>
            {sectors?.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {errors.sector_id && <span style={errorStyle}>{errors.sector_id.message}</span>}
        </div>

        {/* Cell */}
        <div>
          <label style={labelStyle}>Cell (Optional)</label>
          <select {...register('cell_id')} style={inputStyle} disabled={!selectedSectorId || loadingCells}>
            <option value="0">Select Cell...</option>
            {cells?.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.cell_id && <span style={errorStyle}>{errors.cell_id.message}</span>}
        </div>

        {/* Village */}
        <div>
          <label style={labelStyle}>Village (Optional)</label>
          <select {...register('village_id')} style={inputStyle} disabled={!selectedCellId || loadingVillages}>
            <option value="0">Select Village...</option>
            {villages?.map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
          {errors.village_id && <span style={errorStyle}>{errors.village_id.message}</span>}
        </div>
      </div>

      {/* Map Picker */}
      <div style={{ background: C.surface, padding: '16px', borderRadius: '12px', border: `1px solid ${C.muted}20` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Exact GPS Location (Optional)</label>
          <button
            type="button"
            onClick={handleGetLocation}
            disabled={isGettingLocation}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: C.primary,
              background: `${C.primary}15`,
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: isGettingLocation ? 'wait' : 'pointer'
            }}
          >
            <Navigation2 style={{ width: '14px', height: '14px' }} />
            {isGettingLocation ? 'Locating...' : 'Use My Current Location'}
          </button>
        </div>
        <p style={{ fontSize: '12px', color: C.textSub, marginBottom: '12px' }}>
          Pick the facility on the map or use your current GPS location. If left empty, the system will automatically fallback to the Sector's central coordinates.
        </p>
        <LocationPicker
          lat={currentLat}
          lng={currentLng}
          onChange={(lat, lng) => {
            setValue('latitude', lat);
            setValue('longitude', lng);
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Phone */}
        <div>
          <label style={labelStyle}>Phone Number</label>
          <input
            {...register('phone')}
            placeholder="e.g. +250 788 123 456"
            style={inputStyle}
          />
          {errors.phone && <span style={errorStyle}>{errors.phone.message}</span>}
        </div>

        {/* Email */}
        <div>
          <label style={labelStyle}>Email Address</label>
          <input
            {...register('email')}
            type="email"
            placeholder="e.g. contact@hospital.rw"
            style={inputStyle}
          />
          {errors.email && <span style={errorStyle}>{errors.email.message}</span>}
        </div>
      </div>

      {/* Address */}
      <div>
        <label style={labelStyle}>Detailed Address</label>
        <input
          {...register('address')}
          placeholder="Street name, building, etc."
          style={inputStyle}
        />
        {errors.address && <span style={errorStyle}>{errors.address.message}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Image Upload */}
        <div>
          <label style={labelStyle}>Facility Image (Optional)</label>
          <input
            type="file"
            accept="image/*"
            {...register('imageUrl')}
            style={{ ...inputStyle, padding: '7px 14px' }} // Adjusted padding for file input
          />
          {errors.imageUrl && <span style={errorStyle}>{errors.imageUrl.message as string}</span>}
        </div>

        {/* Is Partner */}
        <div style={{ display: 'flex', alignItems: 'center', height: '100%', paddingTop: '24px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              {...register('isPartner')}
              style={{ width: '18px', height: '18px', accentColor: C.primary }}
            />
            <span style={{ fontSize: '14px', fontWeight: 500, color: C.text }}>
              Official Partner Facility
            </span>
          </label>
        </div>
      </div>

      {/* Submit Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
        <button
          type="submit"
          disabled={isLoading}
          style={{
            background: `linear-gradient(135deg, ${C.primary}, #2a5620)`,
            color: C.accentLight,
            border: "none",
            borderRadius: '8px',
            cursor: isLoading ? "not-allowed" : "pointer",
            padding: "10px 24px",
            fontSize: '14px',
            fontWeight: 500,
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? 'Saving...' : 'Save Facility'}
        </button>
      </div>
    </form>
  );
}
