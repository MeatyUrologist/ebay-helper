import { NextRequest, NextResponse } from 'next/server';

interface ImgBBResponse {
  data?: {
    url: string;
    display_url: string;
    delete_url: string;
  };
  success: boolean;
  status: number;
  error?: {
    message: string;
    code: number;
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File | null;
    const apiKey = formData.get('apiKey') as string | null;

    if (!image) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'No API key provided' },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await image.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');

    // Upload to ImgBB
    const imgbbFormData = new FormData();
    imgbbFormData.append('image', base64);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: 'POST',
        body: imgbbFormData,
      }
    );

    const result: ImgBBResponse = await response.json();

    if (!result.success) {
      return NextResponse.json(
        { error: result.error?.message || 'Upload failed' },
        { status: result.status || 500 }
      );
    }

    return NextResponse.json({
      url: result.data?.display_url || result.data?.url,
      deleteUrl: result.data?.delete_url,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
