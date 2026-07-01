import Stripe from 'stripe';

/**
 * Payment provider abstraction — swap this file to switch to PayTabs/MyFatoorah later.
 * Currently: Stripe via environment variable (STRIPE_SECRET_KEY).
 */

function getSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      'STRIPE_SECRET_KEY environment variable is required. ' +
      'Add it via Replit Secrets (Tools → Secrets) or connect the Stripe integration.'
    );
  }
  return key;
}

export function getStripeClient(): Stripe {
  return new Stripe(getSecretKey(), { apiVersion: '2025-05-28.basil' });
}

export function getWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error('STRIPE_WEBHOOK_SECRET environment variable is required.');
  }
  return secret;
}

export function getPublishableKey(): string {
  const key = process.env.STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error('STRIPE_PUBLISHABLE_KEY environment variable is required.');
  }
  return key;
}
