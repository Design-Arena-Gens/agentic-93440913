import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { logSync } from '@/lib/services/deviceService';
import { SyncStatus, SyncType } from '@prisma/client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const payloadSchema = z.object({
  name: z.string().min(2),
  ipAddress: z.string().min(7),
  port: z.number().int().min(1),
  location: z.string().optional().nullable(),
  serialNumber: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  autoSync: z.boolean().optional(),
  syncInterval: z.number().int().min(1).max(60).optional()
});

export async function GET() {
  const devices = await prisma.biometricDevice.findMany({
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(devices);
}

export async function POST(request: Request) {
  const json = await request.json();
  const payload = payloadSchema.safeParse(json);

  if (!payload.success) {
    return NextResponse.json({ error: payload.error.issues[0]?.message ?? 'Invalid payload' }, { status: 400 });
  }

  const device = await prisma.biometricDevice.create({
    data: {
      name: payload.data.name,
      ipAddress: payload.data.ipAddress,
      port: payload.data.port,
      location: payload.data.location,
      serialNumber: payload.data.serialNumber,
      model: payload.data.model ?? 'ZKTeco',
      autoSync: payload.data.autoSync ?? true,
      syncInterval: payload.data.syncInterval ?? 5
    }
  });

  await logSync(device.id, SyncType.DEVICE_REGISTER, SyncStatus.SUCCESS, 'Device registered');

  return NextResponse.json(device, { status: 201 });
}
