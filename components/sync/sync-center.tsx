'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { postJson, fetcher } from '@/lib/http';
import { formatDistanceToNow } from 'date-fns';

export type SyncLogResponse = {
  id: string;
  device: { name: string };
  type: 'HEARTBEAT' | 'EMPLOYEE_PUSH' | 'ATTENDANCE_PULL' | 'DEVICE_REGISTER';
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
  message?: string | null;
  durationMs?: number | null;
  syncedAt: string;
};

export function SyncCenter({ initialLogs }: { initialLogs: SyncLogResponse[] }) {
  const { data, mutate } = useSWR<SyncLogResponse[]>('/api/sync/logs', fetcher, { fallbackData: initialLogs, refreshInterval: 10000 });
  const [syncing, setSyncing] = useState(false);
  const [attendanceSyncing, setAttendanceSyncing] = useState(false);

  const runFullSync = async () => {
    setSyncing(true);
    try {
      await postJson('/api/sync', { scope: 'all' });
      await mutate();
    } finally {
      setSyncing(false);
    }
  };

  const pullAttendance = async () => {
    setAttendanceSyncing(true);
    try {
      await postJson('/api/sync', { scope: 'attendance' });
      await mutate();
    } finally {
      setAttendanceSyncing(false);
    }
  };

  const variantForStatus = (status: SyncLogResponse['status']) => {
    if (status === 'SUCCESS') return 'green';
    if (status === 'FAILED') return 'red';
    return 'yellow';
  };

  return (
    <Card
      header={
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Orchestration</p>
            <h2 className="text-lg font-semibold text-white">Sync Automation</h2>
          </div>
          <div className="flex gap-3">
            <Button intent="secondary" onClick={pullAttendance} disabled={attendanceSyncing}>
              {attendanceSyncing ? 'Pulling logs…' : 'Pull attendance'}
            </Button>
            <Button onClick={runFullSync} disabled={syncing}>
              {syncing ? 'Syncing...' : 'Sync everything'}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flow-root">
        <table className="min-w-full divide-y divide-white/5 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-2">Device</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Message</th>
              <th className="px-4 py-2">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data?.map((log) => (
              <tr key={log.id} className="hover:bg-slate-900/60">
                <td className="px-4 py-3 font-medium text-white">{log.device.name}</td>
                <td className="px-4 py-3">
                  <Badge variant="blue">{log.type.replaceAll('_', ' ')}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={variantForStatus(log.status)}>{log.status}</Badge>
                </td>
                <td className="px-4 py-3 text-slate-300">{log.message ?? '—'}</td>
                <td className="px-4 py-3 text-slate-400">{formatDistanceToNow(new Date(log.syncedAt), { addSuffix: true })}</td>
              </tr>
            ))}
            {data && data.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-center text-slate-400" colSpan={5}>
                  No sync activity yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
