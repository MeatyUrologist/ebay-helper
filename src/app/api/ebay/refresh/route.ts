import { NextRequest, NextResponse } from 'next/server';
import { EBAY_ENDPOINTS, EBAY_OAUTH_SCOPES } from '@/lib/ebay/constants';

export async function POST(request: NextRequest) {
  try {
    const { refreshToken, clientId, clientSecret, environment } = await request.json();

    if (!refreshToken || !clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const endpoints = EBAY_ENDPOINTS[environment as 'sandbox' | 'production'] || EBAY_ENDPOINTS.sandbox;
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const tokenResponse = await fetch(endpoints.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        scope: EBAY_OAUTH_SCOPES,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('Token refresh error:', tokenData);
      return NextResponse.json(
        { error: tokenData.error_description || 'Failed to refresh token' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || refreshToken,
      expiresIn: tokenData.expires_in,
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json(
      { error: 'Failed to refresh access token' },
      { status: 500 }
    );
  }
}
