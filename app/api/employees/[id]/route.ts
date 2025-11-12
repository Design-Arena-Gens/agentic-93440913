import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { syncEmployeesAcrossFleet } from '@/lib/services/syncService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const payloadSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  empId: z.string().min(2),
  email: z.string().email(),
  profilePhotoUrl: z.string().url().optional().nullable(),
  pin: z.string().optional().nullable(),
  rfid: z.string().optional().nullable()
});

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const json = await request.json();
  const payload = payloadSchema.safeParse(json);
  if (!payload.success) {
    return NextResponse.json({ error: payload.error.issues[0]?.message ?? 'Invalid payload' }, { status: 400 });
  }

  const employee = await prisma.employee.update({
    where: { id: params.id },
    data: {
      name: payload.data.name,
      empId: payload.data.empId,
      email: payload.data.email,
      profilePhotoUrl: payload.data.profilePhotoUrl,
      pin: payload.data.pin,
      rfid: payload.data.rfid
    }
  });

  syncEmployeesAcrossFleet().catch((error) => console.error('Employee fleet sync failed', error));

  return NextResponse.json(employee);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.employee.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const employee = await prisma.employee.findUnique({ where: { id: params.id } });
  if (!employee) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(employee);
}
