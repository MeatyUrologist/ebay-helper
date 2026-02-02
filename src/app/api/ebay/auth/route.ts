import { NextRequest, NextResponse } from 'next/server';
import { EBAY_ENDPOINTS, EBAY_OAUTH_SCOPES } from '@/lib/ebay/constants';

export async function POST(request: NextRequest) {
  try {
    const { clientId, environment } = await request.json();

    if (!clientId) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    const endpoints = EBAY_ENDPOINTS[environment as 'sandbox' | 'production'] || EBAY_ENDPOINTS.sandbox;

    // Get the origin for the redirect URI
    const origin = request.headers.get('origin') || 'http://localhost:3000';
    const redirectUri = `${origin}/api/ebay/callback`;

    // Build the authorization URL
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: EBAY_OAUTH_SCOPES,
      prompt: 'login',
    });

    const authUrl = `${endpoints.auth}?${params.toString()}`;

    return NextResponse.json({ authUrl, redirectUri });
  } catch (error) {
    console.error('eBay auth error:', error);
    return NextResponse.json(
      { error: 'Failed to generate auth URL' },
      { status: 500 }
    );
  }
}
