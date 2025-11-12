'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { EmployeeForm, type EmployeeFormValues } from './employee-form';
import { deleteJson, fetcher, postJson } from '@/lib/http';
import { Badge } from '@/components/ui/badge';

export type EmployeeResponse = {
  id: string;
  empId: string;
  name: string;
  email: string;
  profilePhotoUrl?: string | null;
  pin?: string | null;
  rfid?: string | null;
  createdAt: string;
  registrations: { deviceId: string; synced: boolean }[];
};

export function EmployeeManager({ initialData }: { initialData: EmployeeResponse[] }) {
  const { data, mutate } = useSWR<EmployeeResponse[]>('/api/employees', fetcher, {
    fallbackData: initialData
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeFormValues | undefined>(undefined);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (employee: EmployeeResponse) => {
    setEditing({
      id: employee.id,
      name: employee.name,
      empId: employee.empId,
      email: employee.email,
      profilePhotoUrl: employee.profilePhotoUrl ?? '',
      pin: employee.pin ?? '',
      rfid: employee.rfid ?? ''
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteJson(`/api/employees/${id}`);
      await mutate();
    } finally {
      setDeletingId(null);
    }
  };

  const handleResync = async () => {
    setSyncing(true);
    try {
      await postJson('/api/sync', { scope: 'employees' });
      await mutate();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card
      header={
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">People Directory</p>
            <h2 className="text-lg font-semibold text-white">Employee Synchronization</h2>
          </div>
          <div className="flex gap-3">
            <Button intent="secondary" onClick={handleResync} disabled={syncing}>
              {syncing ? 'Syncing...' : 'Sync to all devices'}
            </Button>
            <Button onClick={openCreate}>Onboard Employee</Button>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((employee) => (
          <div key={employee.id} className="flex gap-4 rounded-2xl border border-white/5 bg-slate-900/70 p-5">
            <div className="flex-shrink-0">
              {employee.profilePhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={employee.profilePhotoUrl} alt={employee.name} className="h-16 w-16 rounded-2xl object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/20 text-lg font-semibold text-brand-200">
                  {employee.name
                    .split(' ')
                    .map((part) => part[0]?.toUpperCase())
                    .join('')}
                </div>
              )}
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-white">{employee.name}</h3>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{employee.empId}</p>
                </div>
                <div className="flex gap-2">
                  <Button intent="ghost" size="sm" onClick={() => openEdit(employee)}>Edit</Button>
                  <Button intent="ghost" size="sm" onClick={() => handleDelete(employee.id)} disabled={deletingId === employee.id}>
                    {deletingId === employee.id ? 'Removing...' : 'Delete'}
                  </Button>
                </div>
              </div>
              <p className="text-sm text-slate-300">{employee.email}</p>
              <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                {employee.pin ? <Badge variant="yellow">PIN {employee.pin}</Badge> : null}
                {employee.rfid ? <Badge variant="blue">RFID {employee.rfid}</Badge> : null}
                {employee.registrations.length ? (
                  <Badge variant="green">{employee.registrations.length} device sync</Badge>
                ) : (
                  <Badge variant="red">Not synced</Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Update Employee' : 'Onboard Employee'}>
        <EmployeeForm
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
