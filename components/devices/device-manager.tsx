'use client';

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { DeviceForm, type DeviceFormValues } from './device-form';
import { deleteJson, fetcher, postJson } from '@/lib/http';
import { formatDistanceToNow } from 'date-fns';

export type DeviceResponse = {
  id: string;
  name: string;
  ipAddress: string;
  port: number;
  location?: string | null;
  serialNumber?: string | null;
  model?: string | null;
  status: 'ONLINE' | 'OFFLINE' | 'ERROR';
  lastHeartbeat?: string | null;
  lastSync?: string | null;
  autoSync: boolean;
  syncInterval: number;
};

export function DeviceManager({ initialData }: { initialData: DeviceResponse[] }) {
  const { data, mutate, isLoading } = useSWR<DeviceResponse[]>('/api/devices', fetcher, {
    fallbackData: initialData
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DeviceFormValues | undefined>(undefined);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      postJson('/api/sync', { scope: 'auto' }).catch(() => undefined);
      mutate();
    }, 60 * 1000);
    return () => clearInterval(timer);
  }, [mutate]);

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (device: DeviceResponse) => {
    setEditing({
      id: device.id,
      name: device.name,
      ipAddress: device.ipAddress,
      port: device.port,
      location: device.location ?? '',
      serialNumber: device.serialNumber ?? '',
      model: device.model ?? '',
      autoSync: device.autoSync,
      syncInterval: device.syncInterval
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteJson(`/api/devices/${id}`);
      await mutate();
    } finally {
      setDeletingId(null);
    }
  };

  const handleManualSync = async (id: string) => {
    setSyncingId(id);
    try {
      await postJson(`/api/devices/${id}/sync`, {});
      await mutate();
    } finally {
      setSyncingId(null);
    }
  };

  const badgeVariant = (status: DeviceResponse['status']) => {
    if (status === 'ONLINE') return 'green';
    if (status === 'ERROR') return 'red';
    return 'slate';
  };

  return (
    <Card
      header={
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">ZKTeco Fleet</p>
            <h2 className="text-lg font-semibold text-white">Device Control Center</h2>
          </div>
          <Button onClick={openCreate} intent="primary">Register New Device</Button>
        </div>
      }
    >
      <div className="space-y-4">
        {isLoading && !data?.length ? <p className="text-sm text-slate-400">Loading devices...</p> : null}
        {data && data.length === 0 ? <p className="text-sm text-slate-400">No devices registered yet.</p> : null}
        <div className="grid gap-4 md:grid-cols-2">
          {data?.map((device) => (
            <div key={device.id} className="group flex flex-col gap-4 rounded-2xl border border-white/5 bg-slate-900/70 p-5 transition hover:border-brand-400/40 hover:bg-slate-900">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-white">{device.name}</h3>
                    <Badge variant={badgeVariant(device.status)}>{device.status}</Badge>
                  </div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{device.model ?? 'ZKTeco'}</p>
                </div>
                <div className="flex gap-2">
                  <Button intent="ghost" size="sm" onClick={() => openEdit(device)}>Edit</Button>
                  <Button
                    intent="ghost"
                    size="sm"
                    onClick={() => handleDelete(device.id)}
                    disabled={deletingId === device.id}
                  >
                    {deletingId === device.id ? 'Removing...' : 'Delete'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                <div>
                  <p className="text-slate-500">IP Address</p>
                  <p className="font-semibold text-slate-200">{device.ipAddress}:{device.port}</p>
                </div>
                <div>
                  <p className="text-slate-500">Serial</p>
                  <p className="font-semibold text-slate-200">{device.serialNumber ?? '—'}</p>
                </div>
                <div>
                  <p className="text-slate-500">Last Sync</p>
                  <p className="font-semibold text-slate-200">
                    {device.lastSync ? `${formatDistanceToNow(new Date(device.lastSync), { addSuffix: true })}` : 'Never'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Heartbeat</p>
                  <p className="font-semibold text-slate-200">
                    {device.lastHeartbeat ? `${formatDistanceToNow(new Date(device.lastHeartbeat), { addSuffix: true })}` : 'Awaiting'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/50 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">Auto Sync</p>
                  <p className="text-xs text-slate-400">Every {device.syncInterval} minutes</p>
                </div>
                <Button intent="secondary" size="sm" onClick={() => handleManualSync(device.id)} disabled={syncingId === device.id}>
                  {syncingId === device.id ? 'Syncing…' : 'Manual Sync'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Update Device' : 'Register Device'}
        description="Manage biometric controllers and keep them orchestrated."
      >
        <DeviceForm
          initialData={editing}
          onSuccess={() => {
            setModalOpen(false);
            mutate();
          }}
        />
      </Modal>
    </Card>
  );
}
