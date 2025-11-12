import DashboardShell from '@/components/dashboard/shell';
import { Card } from '@/components/ui/card';
import { getDashboardSnapshot } from '@/lib/data/dashboard';
import { DeviceManager } from '@/components/devices/device-manager';
import { prisma } from '@/lib/prisma';
import { EmployeeManager } from '@/components/employees/employee-manager';
import { AttendanceFeed } from '@/components/attendance/attendance-feed';
import { SyncCenter } from '@/components/sync/sync-center';
import { format } from 'date-fns';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Page() {
  const [snapshot, employees] = await Promise.all([
    getDashboardSnapshot(),
    prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        registrations: {
          select: { deviceId: true, synced: true }
        }
      }
    })
  ]);

  const devices = snapshot.devices.map((device) => ({
    ...device,
    lastSync: device.lastSync?.toISOString() ?? null,
    lastHeartbeat: device.lastHeartbeat?.toISOString() ?? null
  }));

  const attendanceItems = snapshot.recentAttendance.map((item) => ({
    ...item,
    punchTime: item.punchTime.toISOString()
  }));

  const syncLogs = snapshot.recentSyncs.map((item) => ({
    ...item,
    syncedAt: item.syncedAt.toISOString()
  }));

  const employeeData = employees.map((employee) => ({
    ...employee,
    createdAt: employee.createdAt.toISOString()
  }));

  return (
    <DashboardShell>
      <section className="grid gap-4 md:grid-cols-4">
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Total Devices</p>
          <p className="mt-3 text-4xl font-semibold text-white">{snapshot.deviceCount}</p>
          <p className="mt-2 text-xs text-slate-400">{snapshot.onlineDevices} online right now</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Employees</p>
          <p className="mt-3 text-4xl font-semibold text-white">{snapshot.employeeCount}</p>
          <p className="mt-2 text-xs text-slate-400">Synced fleet-wide</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Check-ins Today</p>
          <p className="mt-3 text-4xl font-semibold text-white">{snapshot.attendanceToday}</p>
          <p className="mt-2 text-xs text-slate-400">Last updated {format(new Date(), 'HH:mm')}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Last Sync</p>
          <p className="mt-3 text-4xl font-semibold text-white">
            {devices[0]?.lastSync ? format(new Date(devices[0].lastSync!), 'HH:mm') : '—'}
          </p>
          <p className="mt-2 text-xs text-slate-400">Most recent device heartbeat tracked</p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <DeviceManager initialData={devices} />
        <EmployeeManager initialData={employeeData} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <AttendanceFeed items={attendanceItems} />
        <SyncCenter initialLogs={syncLogs} />
      </section>
    </DashboardShell>
  );
}
