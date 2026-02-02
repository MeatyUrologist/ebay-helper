export const EBAY_OAUTH_SCOPES = [
  'https://api.ebay.com/oauth/api_scope',
  'https://api.ebay.com/oauth/api_scope/sell.inventory',
  'https://api.ebay.com/oauth/api_scope/sell.account',
  'https://api.ebay.com/oauth/api_scope/sell.fulfillment',
  'https://api.ebay.com/oauth/api_scope/sell.feeds',
].join(' ');

export const EBAY_ENDPOINTS = {
  sandbox: {
    auth: 'https://auth.sandbox.ebay.com/oauth2/authorize',
    token: 'https://api.sandbox.ebay.com/identity/v1/oauth2/token',
    api: 'https://api.sandbox.ebay.com',
  },
  production: {
    auth: 'https://auth.ebay.com/oauth2/authorize',
    token: 'https://api.ebay.com/identity/v1/oauth2/token',
    api: 'https://api.ebay.com',
  },
} as const;

export const EBAY_CATEGORY_ID = '183454'; // CCG Individual Cards

export const CONDITION_MAP: Record<string, { id: string; description: string }> = {
  'near mint': { id: '4000', description: 'Near Mint or Better' },
  'nm': { id: '4000', description: 'Near Mint or Better' },
  'lightly played': { id: '4000', description: 'Lightly Played' },
  'lp': { id: '4000', description: 'Lightly Played' },
  'moderately played': { id: '4000', description: 'Moderately Played' },
  'mp': { id: '4000', description: 'Moderately Played' },
  'heavily played': { id: '4000', description: 'Heavily Played' },
  'hp': { id: '4000', description: 'Heavily Played' },
  'damaged': { id: '4000', description: 'Damaged' },
};
