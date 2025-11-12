'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { postJson, putJson } from '@/lib/http';
import { z } from 'zod';

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  ipAddress: z.string().min(7),
  port: z.number().int().min(1),
  location: z.string().optional(),
  serialNumber: z.string().optional(),
  model: z.string().optional(),
  autoSync: z.boolean().default(true),
  syncInterval: z.number().int().min(1).max(60)
});

export type DeviceFormValues = z.infer<typeof schema>;

export function DeviceForm({
  initialData,
  onSuccess
}: {
  initialData?: Partial<DeviceFormValues>;
  onSuccess?: () => void;
}) {
  const [form, setForm] = useState<DeviceFormValues>({
    id: initialData?.id,
    name: initialData?.name ?? '',
    ipAddress: initialData?.ipAddress ?? '',
    port: initialData?.port ?? 4370,
    location: initialData?.location ?? '',
    serialNumber: initialData?.serialNumber ?? '',
    model: initialData?.model ?? 'ZKTeco',
    autoSync: initialData?.autoSync ?? true,
    syncInterval: initialData?.syncInterval ?? 5
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: keyof DeviceFormValues, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = schema.parse({
        ...form,
        port: Number(form.port),
        syncInterval: Number(form.syncInterval)
      });
      if (payload.id) {
        await putJson(`/api/devices/${payload.id}`, payload);
      } else {
        await postJson('/api/devices', payload);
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Device Name</label>
          <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="HQ Main Entrance" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Model</label>
          <Input value={form.model} onChange={(e) => handleChange('model', e.target.value)} placeholder="ZKTeco MB560" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">IP Address</label>
          <Input value={form.ipAddress} onChange={(e) => handleChange('ipAddress', e.target.value)} placeholder="192.168.1.25" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Port</label>
          <Input type="number" value={form.port} onChange={(e) => handleChange('port', Number(e.target.value))} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Location</label>
          <Input value={form.location ?? ''} onChange={(e) => handleChange('location', e.target.value)} placeholder="Headquarters" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Serial Number</label>
          <Input value={form.serialNumber ?? ''} onChange={(e) => handleChange('serialNumber', e.target.value)} placeholder="SN-001-2024" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/80 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-200">Auto Sync</p>
            <p className="text-xs text-slate-400">Automatically synchronize employees & logs</p>
          </div>
          <Switch checked={form.autoSync} onCheckedChange={(checked) => handleChange('autoSync', checked)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Sync Interval (minutes)</label>
          <Input type="number" min={1} max={60} value={form.syncInterval} onChange={(e) => handleChange('syncInterval', Number(e.target.value))} />
        </div>
      </div>

      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={loading} intent="primary">
          {loading ? 'Saving...' : 'Save Device'}
        </Button>
      </div>
    </form>
  );
}
