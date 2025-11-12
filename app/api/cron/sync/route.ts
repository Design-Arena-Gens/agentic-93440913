import { NextResponse } from 'next/server';
import { autoSyncDueDevices } from '@/lib/services/syncService';

export async function GET() {
  const results = await autoSyncDueDevices();
  return NextResponse.json({ ok: true, results });
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const runtime = 'nodejs';
