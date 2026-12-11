const ALPHANUMERIC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a non-guessable, human-readable unique request ID
 * e.g. SAR-20261208-K7P4M9
 */
export function generateRequestId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += ALPHANUMERIC.charAt(Math.floor(Math.random() * ALPHANUMERIC.length));
  }
  return `SAR-${y}${m}${d}-${suffix}`;
}

export function generateId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now()}-${rand}`;
}

export function createIdempotencyKey(category: string, text: string): string {
  const normalized = text.trim().toLowerCase().slice(0, 48);
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) | 0;
  }
  const timeBucket = Math.floor(Date.now() / 10000); // 10-second dedup window
  return `${category}-${Math.abs(hash)}-${timeBucket}`;
}
