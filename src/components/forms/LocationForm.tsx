'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const locationSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  nameRw: z.string().optional().or(z.literal('')),
  parentId: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()),
  lat: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()),
  lng: z.preprocess((val) => (val === '' ? undefined : Number(val)), z.number().optional()),
});

type LocationFormValues = z.infer<typeof locationSchema>;

interface LocationFormProps {
  type: 'province' | 'district' | 'sector';
  parents?: any[];
  onSubmit: (data: LocationFormValues) => void;
  isLoading?: boolean;
}

export function LocationForm({ type, parents, onSubmit, isLoading }: LocationFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: '',
      nameRw: '',
      parentId: 0 as number,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Name (English/French)</label>
        <Input {...register('name')} placeholder={`e.g. ${type === 'province' ? 'Kigali City' : type === 'district' ? 'Nyarugenge' : 'Kiyovu'}`} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Name (Kinyarwanda)</label>
        <Input {...register('nameRw')} placeholder="Optional" />
      </div>

      {type !== 'province' && parents && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Parent {type === 'district' ? 'Province' : 'District'}</label>
          <select 
            {...register('parentId')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="0">Select parent...</option>
            {parents.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {errors.parentId && <p className="text-xs text-red-500">{errors.parentId.message}</p>}
        </div>
      )}

      {type === 'sector' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Center Latitude</label>
            <Input {...register('lat')} type="number" step="any" placeholder="-1.94..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Center Longitude</label>
            <Input {...register('lng')} type="number" step="any" placeholder="30.06..." />
          </div>
        </div>
      )}

      <Button type="submit" className="w-full" isLoading={isLoading}>
        Add {type.charAt(0).toUpperCase() + type.slice(1)}
      </Button>
    </form>
  );
}
