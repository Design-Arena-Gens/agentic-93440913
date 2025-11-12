import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const payloadSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  ipAddress: z.string().min(7),
  port: z.number().int().min(1),
  location: z.string().optional().nullable(),
  serialNumber: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  autoSync: z.boolean().optional(),
  syncInterval: z.number().int().min(1).max(60).optional()
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const json = await request.json();
  const payload = payloadSchema.safeParse(json);
  if (!payload.success) {
    return NextResponse.json({ error: payload.error.issues[0]?.message ?? 'Invalid payload' }, { status: 400 });
  }

  const device = await prisma.biometricDevice.update({
    where: { id: params.id },
    data: {
      name: payload.data.name,
      ipAddress: payload.data.ipAddress,
      port: payload.data.port,
      location: payload.data.location,
      serialNumber: payload.data.serialNumber,
      model: payload.data.model,
      autoSync: payload.data.autoSync ?? true,
      syncInterval: payload.data.syncInterval ?? 5
    }
  });

  return NextResponse.json(device);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.biometricDevice.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const device = await prisma.biometricDevice.findUnique({ where: { id: params.id } });
  if (!device) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(device);
}
