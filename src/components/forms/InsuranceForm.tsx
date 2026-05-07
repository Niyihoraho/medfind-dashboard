'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const insuranceSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  type: z.enum(['public', 'private', 'international'], {
    message: 'Please select a valid type',
  }),
  description: z.string().optional().or(z.literal('')),
});

type InsuranceFormValues = z.infer<typeof insuranceSchema>;

interface InsuranceFormProps {
  initialData?: Partial<InsuranceFormValues>;
  onSubmit: (data: InsuranceFormValues) => void;
  isLoading?: boolean;
}

export function InsuranceForm({ initialData, onSubmit, isLoading }: InsuranceFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<InsuranceFormValues>({
    resolver: zodResolver(insuranceSchema),
    defaultValues: {
      name: initialData?.name || '',
      type: (initialData?.type as any) || 'public',
      description: initialData?.description || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Insurance Name</label>
        <Input {...register('name')} placeholder="e.g. RSSB Mutuelle" />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Type</label>
        <select 
          {...register('type')} 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="international">International</option>
        </select>
        {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Description (Optional)</label>
        <textarea 
          {...register('description')}
          rows={3}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Briefly describe the insurance scheme..."
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
      </div>

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {initialData ? 'Update Insurance' : 'Create Insurance'}
      </Button>
    </form>
  );
}
