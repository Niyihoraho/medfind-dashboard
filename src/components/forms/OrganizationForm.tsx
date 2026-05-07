'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const organizationSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  ownershipType: z.enum(['public', 'private', 'ngo']),
});

type OrganizationFormValues = z.infer<typeof organizationSchema>;

interface OrganizationFormProps {
  initialData?: Partial<OrganizationFormValues>;
  onSubmit: (data: OrganizationFormValues) => void;
  isLoading?: boolean;
}

export function OrganizationForm({ initialData, onSubmit, isLoading }: OrganizationFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: initialData?.name || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      ownershipType: initialData?.ownershipType || 'private',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Organization Name</label>
        <Input {...register('name')} placeholder="e.g. King Faisal Hospital Group" />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Email (Optional)</label>
          <Input {...register('email')} placeholder="contact@org.com" />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Phone (Optional)</label>
          <Input {...register('phone')} placeholder="+250..." />
          {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Ownership Type</label>
        <select 
          {...register('ownershipType')}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="ngo">NGO</option>
        </select>
        {errors.ownershipType && <p className="text-xs text-red-500">{errors.ownershipType.message}</p>}
      </div>

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {initialData ? 'Update Organization' : 'Create Organization'}
      </Button>
    </form>
  );
}
