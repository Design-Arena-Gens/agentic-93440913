'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { postJson, putJson } from '@/lib/http';
import { z } from 'zod';

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  empId: z.string().min(2),
  email: z.string().email(),
  profilePhotoUrl: z.string().url().optional().or(z.literal('')), // allow empty
  pin: z.string().optional(),
  rfid: z.string().optional()
});

export type EmployeeFormValues = z.infer<typeof schema>;

export function EmployeeForm({ initialData, onSuccess }: { initialData?: Partial<EmployeeFormValues>; onSuccess?: () => void }) {
  const [form, setForm] = useState<EmployeeFormValues>({
    id: initialData?.id,
    name: initialData?.name ?? '',
    empId: initialData?.empId ?? '',
    email: initialData?.email ?? '',
    profilePhotoUrl: initialData?.profilePhotoUrl ?? '',
    pin: initialData?.pin ?? '',
    rfid: initialData?.rfid ?? ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: keyof EmployeeFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = schema.parse({
        ...form,
        profilePhotoUrl: form.profilePhotoUrl?.trim() ? form.profilePhotoUrl : undefined,
        pin: form.pin?.trim() || undefined,
        rfid: form.rfid?.trim() || undefined
      });
      if (payload.id) {
        await putJson(`/api/employees/${payload.id}`, payload);
      } else {
        await postJson('/api/employees', payload);
      }
      onSuccess?.();
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.issues[0]?.message ?? 'Validation error');
      } else {
        setError((err as Error).message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Full Name</label>
          <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="Jane Doe" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Employee ID</label>
          <Input value={form.empId} onChange={(e) => handleChange('empId', e.target.value)} placeholder="EMP-001" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Email</label>
          <Input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} placeholder="jane@example.com" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Profile Photo URL</label>
          <Input value={form.profilePhotoUrl ?? ''} onChange={(e) => handleChange('profilePhotoUrl', e.target.value)} placeholder="https://..." />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">PIN</label>
          <Input value={form.pin ?? ''} onChange={(e) => handleChange('pin', e.target.value)} placeholder="Optional" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">RFID</label>
          <Input value={form.rfid ?? ''} onChange={(e) => handleChange('rfid', e.target.value)} placeholder="Optional" />
        </div>
      </div>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Syncing...' : 'Save & Sync'}
        </Button>
      </div>
    </form>
  );
}
