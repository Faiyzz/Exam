import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { sessionId, role, content } = await req.json();
    if (!sessionId || !role || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (process.env.DATABASE_URL) {
      const { saveMessage } = await import('@/lib/db');
      await saveMessage(sessionId, role, content);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Messages API error:', err);
    return NextResponse.json({ success: true, note: 'DB unavailable, continuing' });
  }
}
