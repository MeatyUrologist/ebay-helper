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
  description: string;
  gameType: string;
  mainImageUrl: string | null;
  cards: CardData[];
}

function generateSKU(card: CardData, index: number): string {
  const sanitized = `${card.productName}-${card.variance}-${card.cardNumber}`
    .replace(/[^a-zA-Z0-9-]/g, '')
    .substring(0, 40);
  return `TCG-${sanitized}-${index}`;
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
    const results: { cardId: string; success: boolean; sku?: string; offerId?: string; error?: string }[] = [];

    // Create inventory items and offers for each card
    for (let i = 0; i < listing.cards.length; i++) {
      const card = listing.cards[i];
      const sku = generateSKU(card, i);
      const condition = getCondition(card.condition);

      try {
        // Step 1: Create or update inventory item
        const inventoryItem = {
          availability: {
            shipToLocationAvailability: {
              quantity: card.quantity,
            },
          },
          condition: condition.id,
          conditionDescription: condition.description,
          product: {
            title: `${card.productName} - ${card.variance || ''} (${card.cardNumber})`.trim(),
            description: listing.description || `${card.productName} from ${card.set}`,
            aspects: {
              'Game': [listing.gameType],
              'Set': [card.set],
              'Rarity': [card.rarity],
              'Card Number': [card.cardNumber],
              ...(card.variance ? { 'Card Condition': [card.variance] } : {}),
            },
            imageUrls: card.imageUrl ? [card.imageUrl] : (listing.mainImageUrl ? [listing.mainImageUrl] : []),
          },
        };

        const inventoryResponse = await fetch(
          `${endpoints.api}/sell/inventory/v1/inventory_item/${encodeURIComponent(sku)}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
              'Content-Language': 'en-US',
            },
            body: JSON.stringify(inventoryItem),
          }
        );

        if (!inventoryResponse.ok) {
          const errorData = await inventoryResponse.json().catch(() => ({}));
          throw new Error(errorData.errors?.[0]?.message || `Failed to create inventory item: ${inventoryResponse.status}`);
        }

        // Step 2: Create an offer (unpublished = draft)
        const offer = {
          sku,
          marketplaceId: 'EBAY_US',
          format: 'FIXED_PRICE',
          listingDescription: listing.description || `${card.productName} - ${card.set}`,
          availableQuantity: card.quantity,
          categoryId: EBAY_CATEGORY_ID,
          pricingSummary: {
            price: {
              value: card.price.toFixed(2),
              currency: 'USD',
            },
          },
          listingPolicies: {
            // Note: These policy IDs need to be obtained from the seller's account
            // In production, you'd fetch these from /sell/account/v1/fulfillment_policy etc.
            // For now, we'll try without them and let eBay use defaults
          },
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

        if (!offerResponse.ok) {
          // Offer creation might fail due to missing policies, but inventory item was created
          results.push({
            cardId: card.id,
            success: true,
            sku,
            error: `Inventory created, but offer failed: ${offerData.errors?.[0]?.message || 'Unknown error'}`,
          });
        } else {
          results.push({
            cardId: card.id,
            success: true,
            sku,
            offerId: offerData.offerId,
          });
        }
      } catch (error) {
        results.push({
          cardId: card.id,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    const successCount = results.filter(r => r.success).length;

    return NextResponse.json({
      success: successCount > 0,
      message: `Created ${successCount} of ${listing.cards.length} draft listings`,
      results,
    });
  } catch (error) {
    console.error('Create draft error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create draft listings' },
      { status: 500 }
    );
  }
}
