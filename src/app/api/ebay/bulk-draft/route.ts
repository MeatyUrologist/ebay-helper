import { NextRequest, NextResponse } from 'next/server';
import { EBAY_ENDPOINTS, EBAY_CATEGORY_ID, CONDITION_MAP } from '@/lib/ebay/constants';

interface CardData {
  id: string;
  productName: string;
  set: string;
  cardNumber: string;
  rarity: string;
  variance: string;
  condition: string;
  quantity: number;
  price: number;
  imageUrl: string | null;
}

interface ListingData {
  title: string;
  titleTemplate: string;
  description: string;
  gameType: string;
  mainImageUrl: string | null;
  cards: CardData[];
}

function generateSKU(card: CardData, index: number): string {
  const sanitized = `${card.productName}-${card.variance}-${card.cardNumber}`
    .replace(/[^a-zA-Z0-9-]/g, '')
    .substring(0, 40);
  return `TCG-${Date.now()}-${sanitized}-${index}`.substring(0, 50);
}

function generateTitle(card: CardData, template: string): string {
  const safeTemplate = template || '{productName} - {variance} ( {cardNumber} )';
  return safeTemplate
    .replace('{productName}', card.productName || '')
    .replace('{set}', card.set || '')
    .replace('{cardNumber}', card.cardNumber || '')
    .replace('{rarity}', card.rarity || '')
    .replace('{condition}', card.condition || '')
    .replace('{variance}', card.variance || '');
}

function getCondition(condition: string): { id: string; description: string } {
  const normalized = condition?.toLowerCase().trim() || '';
  return CONDITION_MAP[normalized] || CONDITION_MAP['near mint'];
}

export async function POST(request: NextRequest) {
  try {
    const { accessToken, environment, listing } = await request.json() as {
      accessToken: string;
      environment: 'sandbox' | 'production';
      listing: ListingData;
    };

    if (!accessToken) {
      return NextResponse.json({ error: 'Not authenticated with eBay' }, { status: 401 });
    }

    if (!listing.cards || listing.cards.length === 0) {
      return NextResponse.json({ error: 'No cards to list' }, { status: 400 });
    }

    const endpoints = EBAY_ENDPOINTS[environment] || EBAY_ENDPOINTS.sandbox;

    // Prepare bulk inventory item requests (max 25 per batch)
    const batchSize = 25;
    const results: { cardId: string; success: boolean; sku?: string; error?: string }[] = [];

    for (let batchStart = 0; batchStart < listing.cards.length; batchStart += batchSize) {
      const batch = listing.cards.slice(batchStart, batchStart + batchSize);

      const inventoryItems = batch.map((card, idx) => {
        const sku = generateSKU(card, batchStart + idx);
        const condition = getCondition(card.condition);
        const title = generateTitle(card, listing.titleTemplate);

        return {
          sku,
          locale: 'en_US',
          product: {
            title: title.substring(0, 80), // eBay title limit
            description: listing.description || `${card.productName} from ${card.set}`,
            aspects: {
              'Game': [listing.gameType],
              'Set': [card.set],
              ...(card.rarity ? { 'Rarity': [card.rarity] } : {}),
              ...(card.cardNumber ? { 'Card Number': [card.cardNumber] } : {}),
              ...(card.variance ? { 'Card Condition': [card.variance] } : {}),
            },
            imageUrls: card.imageUrl
              ? [card.imageUrl]
              : (listing.mainImageUrl ? [listing.mainImageUrl] : []),
          },
          condition: condition.id,
          conditionDescription: condition.description,
          availability: {
            shipToLocationAvailability: {
              quantity: card.quantity,
            },
          },
        };
      });

      // Bulk create inventory items
      const bulkResponse = await fetch(
        `${endpoints.api}/sell/inventory/v1/bulk_create_or_replace_inventory_item`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Content-Language': 'en-US',
          },
          body: JSON.stringify({ requests: inventoryItems }),
        }
      );

      const bulkData = await bulkResponse.json().catch(() => ({ responses: [] }));

      // Process results
      if (bulkData.responses) {
        bulkData.responses.forEach((response: any, idx: number) => {
          const card = batch[idx];
          const sku = inventoryItems[idx].sku;

          if (response.statusCode === 200 || response.statusCode === 201) {
            results.push({
              cardId: card.id,
              success: true,
              sku,
            });
          } else {
            results.push({
              cardId: card.id,
              success: false,
              sku,
              error: response.errors?.[0]?.message || `Status: ${response.statusCode}`,
            });
          }
        });
      } else if (!bulkResponse.ok) {
        // Entire batch failed
        batch.forEach((card) => {
          results.push({
            cardId: card.id,
            success: false,
            error: bulkData.errors?.[0]?.message || 'Batch request failed',
          });
        });
      }

      // Small delay between batches to avoid rate limiting
      if (batchStart + batchSize < listing.cards.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    // Now create offers for successful inventory items (as drafts - unpublished)
    const successfulItems = results.filter(r => r.success && r.sku);
    const offerResults: { sku: string; offerId?: string; error?: string }[] = [];

    for (const item of successfulItems) {
      const card = listing.cards.find(c => c.id === item.cardId);
      if (!card || !item.sku) continue;

      try {
        const offer = {
          sku: item.sku,
          marketplaceId: 'EBAY_US',
          format: 'FIXED_PRICE',
          availableQuantity: card.quantity,
          categoryId: EBAY_CATEGORY_ID,
          pricingSummary: {
            price: {
              value: card.price.toFixed(2),
              currency: 'USD',
            },
          },
          // Not including listingPolicies - eBay will use defaults or require setup
        };

        const offerResponse = await fetch(`${endpoints.api}/sell/inventory/v1/offer`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Content-Language': 'en-US',
          },
          body: JSON.stringify(offer),
        });

        const offerData = await offerResponse.json().catch(() => ({}));

        if (offerResponse.ok) {
          offerResults.push({ sku: item.sku, offerId: offerData.offerId });
        } else {
          offerResults.push({
            sku: item.sku,
            error: offerData.errors?.[0]?.message || 'Failed to create offer',
          });
        }
      } catch (err) {
        offerResults.push({
          sku: item.sku,
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    const inventorySuccess = results.filter(r => r.success).length;
    const offerSuccess = offerResults.filter(r => r.offerId).length;

    return NextResponse.json({
      success: inventorySuccess > 0,
      message: `Created ${inventorySuccess} inventory items and ${offerSuccess} draft offers out of ${listing.cards.length} cards`,
      inventoryResults: results,
      offerResults,
      note: offerSuccess < inventorySuccess
        ? 'Some offers failed - you may need to set up fulfillment/payment/return policies in Seller Hub first.'
        : undefined,
    });
  } catch (error) {
    console.error('Bulk draft error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create bulk draft listings' },
      { status: 500 }
    );
  }
}
