import { NextRequest, NextResponse } from 'next/server';
import { getRequests } from '@/shared/db/mock-data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  const requests = getRequests(status ?? undefined);

  return NextResponse.json({
    success: true,
    data: requests,
  });
}
