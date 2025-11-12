import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? 25);

  const logs = await prisma.attendanceRecord.findMany({
    take: Math.min(limit, 100),
    orderBy: { punchTime: 'desc' },
    include: {
      employee: true,
      device: true
    }
  });

  return NextResponse.json(logs);
}
