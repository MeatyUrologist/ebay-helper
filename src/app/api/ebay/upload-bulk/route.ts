import { NextRequest, NextResponse } from 'next/server';
import { EBAY_ENDPOINTS } from '@/lib/ebay/constants';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const accessToken = formData.get('accessToken') as string;
    const environment = formData.get('environment') as 'sandbox' | 'production';

    if (!accessToken) {
      return NextResponse.json({ error: 'Not authenticated with eBay' }, { status: 401 });
    }

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const endpoints = EBAY_ENDPOINTS[environment] || EBAY_ENDPOINTS.sandbox;

    // Step 1: Create an upload task
    // Using LMS_ADD_ITEM feed type for adding new listings
    const createTaskResponse = await fetch(`${endpoints.api}/sell/feed/v1/task`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      },
      body: JSON.stringify({
        feedType: 'LMS_ADD_ITEM',
        schemaVersion: '1.0',
      }),
    });

    if (!createTaskResponse.ok) {
      const errorData = await createTaskResponse.json().catch(() => ({}));
      console.error('Create task error:', errorData);

      // If LMS_ADD_ITEM doesn't work, the user might need to use File Exchange web UI
      return NextResponse.json({
        error: errorData.errors?.[0]?.message ||
          'Failed to create upload task. You may need to upload the file manually via eBay Seller Hub.',
        suggestion: 'Go to Seller Hub → Listings → Create listings → Upload from file',
      }, { status: 400 });
    }

    const taskData = await createTaskResponse.json();
    const taskId = taskData.taskId;

    // Step 2: Upload the file to the task
    const fileBuffer = await file.arrayBuffer();

    const uploadResponse = await fetch(
      `${endpoints.api}/sell/feed/v1/task/${taskId}/upload_file`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/octet-stream',
          'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
        },
        body: fileBuffer,
      }
    );

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.json().catch(() => ({}));
      console.error('Upload file error:', errorData);
      return NextResponse.json({
        error: errorData.errors?.[0]?.message || 'Failed to upload file',
        taskId,
      }, { status: 400 });
    }

    // Step 3: Get initial task status
    const statusResponse = await fetch(`${endpoints.api}/sell/feed/v1/task/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      },
    });

    const statusData = await statusResponse.json().catch(() => ({}));

    return NextResponse.json({
      success: true,
      taskId,
      status: statusData.status || 'CREATED',
      message: 'File uploaded successfully. eBay is processing your listings.',
      checkStatusUrl: `${endpoints.api}/sell/feed/v1/task/${taskId}`,
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload bulk listing file' },
      { status: 500 }
    );
  }
}

// Endpoint to check task status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('taskId');
    const accessToken = searchParams.get('accessToken');
    const environment = searchParams.get('environment') as 'sandbox' | 'production';

    if (!taskId || !accessToken) {
      return NextResponse.json({ error: 'Missing taskId or accessToken' }, { status: 400 });
    }

    const endpoints = EBAY_ENDPOINTS[environment] || EBAY_ENDPOINTS.sandbox;

    const statusResponse = await fetch(`${endpoints.api}/sell/feed/v1/task/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      },
    });

    if (!statusResponse.ok) {
      const errorData = await statusResponse.json().catch(() => ({}));
      return NextResponse.json({
        error: errorData.errors?.[0]?.message || 'Failed to get task status',
      }, { status: 400 });
    }

    const statusData = await statusResponse.json();

    return NextResponse.json({
      taskId,
      status: statusData.status,
      completionDate: statusData.completionDate,
      uploadSummary: statusData.uploadSummary,
    });
  } catch (error) {
    console.error('Get status error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get task status' },
      { status: 500 }
    );
  }
}
