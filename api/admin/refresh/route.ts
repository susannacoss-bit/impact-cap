import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const token = request.headers.get('x-admin-token');
  if (!token || token !== process.env.ADMIN_TOKEN) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const refreshResponse = await fetch(`${origin}/api/refresh`, { method: 'POST' });
  const json = await refreshResponse.json();
  return NextResponse.json(json, { status: refreshResponse.status });
}
