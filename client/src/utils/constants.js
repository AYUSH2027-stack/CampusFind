export const CATEGORIES = [
  { value: 'wallet', label: 'Wallet' },
  { value: 'phone', label: 'Phone' },
  { value: 'keys', label: 'Keys' },
  { value: 'id-card', label: 'ID Card' },
  { value: 'books', label: 'Books' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'bag', label: 'Bag' },
  { value: 'other', label: 'Other' },
];

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((category) => [category.value, category.label])
);
