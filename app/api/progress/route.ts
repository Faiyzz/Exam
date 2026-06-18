import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { sessionId, page } = await req.json();
    if (!sessionId || !page) {
      return NextResponse.json({ error: 'Missing sessionId or page' }, { status: 400 });
    }

    // If DATABASE_URL is set, try to use Neon; otherwise just respond OK
    if (process.env.DATABASE_URL) {
      const { createOrUpdateSession } = await import('@/lib/db');
      await createOrUpdateSession(sessionId, page);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Progress API error:', err);
    // Non-fatal — site works without DB
    return NextResponse.json({ success: true, note: 'DB unavailable, continuing' });
  }
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId');
  if (!sessionId) return NextResponse.json({ completed: [] });

  if (process.env.DATABASE_URL) {
    try {
      const { getSession } = await import('@/lib/db');
      const session = await getSession(sessionId);
      return NextResponse.json({ completed: session?.completed_pages || [] });
    } catch {
      return NextResponse.json({ completed: [] });
    }
  }
  return NextResponse.json({ completed: [] });
}
