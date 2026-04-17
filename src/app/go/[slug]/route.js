import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source') || 'direct';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    const res = await fetch(`${BACKEND_URL}/api/analytics/track/${slug}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ source, userAgent }),
      cache: 'no-store'
    });

    if (!res.ok) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    const data = await res.json();
    if (!data.gumroadLink) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.redirect(data.gumroadLink);
  } catch (error) {
    return NextResponse.redirect(new URL('/', request.url));
  }
}
