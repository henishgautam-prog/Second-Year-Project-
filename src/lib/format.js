/**
 * Format a numeric amount as Rs. currency matching the screenshot specifications.
 */
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-US')}`;
}

/**
 * Format a Firestore Timestamp or Date into a concise readable time string.
 */
export function formatOrderTime(ts) {
  if (!ts) return 'Just now';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Sort Firestore documents descending by createdAt on the client.
 */
export function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export const DELIVERY_FEE = 0; // "Rs 0 Delivery fee upto RS 500"

export const DIETARY_CATEGORIES = [
  { id: 'All', label: 'All', type: 'all' },
  { id: 'Veg', label: 'Veg', type: 'veg' },
  { id: 'Non-veg', label: 'Non-veg', type: 'non-veg' },
  { id: 'Vegan', label: 'Vegan', type: 'vegan' },
];

export const FOOD_CATEGORIES = [
  { id: 'Burger', label: 'Burger', icon: '🍔' },
  { id: 'Pizza', label: 'Pizza', icon: '🍕' },
  { id: 'Momo', label: 'Momo', icon: '🥟' },
  { id: 'Biryani', label: 'Biryani', icon: '🍲' },
  { id: 'Noodles', label: 'Noodles', icon: '🍜' },
  { id: 'Dessert', label: 'Dessert', icon: '🍰' },
  { id: 'Drinks', label: 'Drinks', icon: '🥤' },
];

export const CUISINE_CATEGORIES = [
  'All',
  'Burger',
  'Pizza',
  'Momo',
  'Biryani',
  'Noodles',
  'Dessert',
  'Drinks',
  'Wood-Fired',
];
