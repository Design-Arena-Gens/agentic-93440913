import { NextResponse } from 'next/server';
import { performDeviceSync } from '@/lib/services/syncService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(_: Request, { params }: { params: { id: string } }) {
  await performDeviceSync(params.id);
  return NextResponse.json({ ok: true });
}
