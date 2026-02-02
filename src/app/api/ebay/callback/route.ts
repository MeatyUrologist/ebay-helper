import { NextRequest, NextResponse } from 'next/server';
import { EBAY_ENDPOINTS } from '@/lib/ebay/constants';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  if (error) {
    // Redirect back to app with error
    const redirectUrl = new URL('/', request.url);
    redirectUrl.searchParams.set('ebay_error', errorDescription || error);
    return NextResponse.redirect(redirectUrl);
  }

  if (!code) {
    const redirectUrl = new URL('/', request.url);
    redirectUrl.searchParams.set('ebay_error', 'No authorization code received');
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect back to app with the code
  // The client will exchange the code for tokens
  const redirectUrl = new URL('/', request.url);
  redirectUrl.searchParams.set('ebay_code', code);
  return NextResponse.redirect(redirectUrl);
}

export async function POST(request: NextRequest) {
  try {
    const { code, clientId, clientSecret, environment, redirectUri } = await request.json();

    if (!code || !clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const endpoints = EBAY_ENDPOINTS[environment as 'sandbox' | 'production'] || EBAY_ENDPOINTS.sandbox;

    // Exchange code for tokens
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const tokenResponse = await fetch(endpoints.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('Token exchange error:', tokenData);
      return NextResponse.json(
        { error: tokenData.error_description || 'Failed to exchange code for tokens' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
    });
  } catch (error) {
    console.error('Token exchange error:', error);
    return NextResponse.json(
      { error: 'Failed to exchange authorization code' },
      { status: 500 }
    );
  }
}
