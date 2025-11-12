import { NextResponse } from 'next/server';
import { z } from 'zod';
import { updateDeviceStatus } from '@/lib/services/deviceService';
import { DeviceStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const schema = z.object({
  id: z.string(),
  status: z.nativeEnum(DeviceStatus)
});

export async function POST(request: Request) {
  const json = await request.json();
  const payload = schema.safeParse(json);
  if (!payload.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const device = await updateDeviceStatus(payload.data.id, payload.data.status);
  return NextResponse.json(device);
}
