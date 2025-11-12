import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { syncEmployeesAcrossFleet } from '@/lib/services/syncService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const payloadSchema = z.object({
  name: z.string().min(2),
  empId: z.string().min(2),
  email: z.string().email(),
  profilePhotoUrl: z.string().url().optional().nullable(),
  pin: z.string().optional().nullable(),
  rfid: z.string().optional().nullable()
});

export async function GET() {
  const employees = await prisma.employee.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      registrations: {
        select: { deviceId: true, synced: true }
      }
    }
  });
  return NextResponse.json(employees);
}

export async function POST(request: Request) {
  const json = await request.json();
  const payload = payloadSchema.safeParse(json);

  if (!payload.success) {
    return NextResponse.json({ error: payload.error.issues[0]?.message ?? 'Invalid payload' }, { status: 400 });
  }

  const employee = await prisma.employee.create({
    data: {
      name: payload.data.name,
      empId: payload.data.empId,
      email: payload.data.email,
      profilePhotoUrl: payload.data.profilePhotoUrl,
      pin: payload.data.pin,
      rfid: payload.data.rfid
    }
  });

  // push to fleet asynchronously
  syncEmployeesAcrossFleet().catch((error) => console.error('Employee fleet sync failed', error));

  return NextResponse.json(employee, { status: 201 });
}
