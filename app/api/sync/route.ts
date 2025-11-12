import { NextResponse } from 'next/server';
import { z } from 'zod';
import { autoSyncDueDevices, performDeviceSync, syncAllDevices, syncAttendanceAcrossFleet, syncEmployeesAcrossFleet } from '@/lib/services/syncService';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const schema = z.object({
  scope: z.enum(['all', 'employees', 'attendance', 'device', 'auto']).default('all'),
  deviceId: z.string().optional()
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => ({}));
  const payload = schema.safeParse(json);

  if (!payload.success) {
    return NextResponse.json({ error: payload.error.issues[0]?.message ?? 'Invalid payload' }, { status: 400 });
  }

  const { scope, deviceId } = payload.data;

  switch (scope) {
    case 'employees':
      await syncEmployeesAcrossFleet();
      break;
    case 'attendance':
      await syncAttendanceAcrossFleet();
      break;
    case 'device':
      if (!deviceId) {
        return NextResponse.json({ error: 'deviceId required' }, { status: 400 });
      }
      await performDeviceSync(deviceId);
      break;
    case 'auto':
      await autoSyncDueDevices();
      break;
    case 'all':
    default:
      await syncAllDevices();
      break;
  }

  const stats = await prisma.biometricDevice.findMany({
    select: { id: true, lastSync: true }
  });

  return NextResponse.json({ ok: true, stats });
}
