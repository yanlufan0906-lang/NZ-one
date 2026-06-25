export const money = (value = 0, currency = 'USD', compact = false) => {
  const numericValue = Number(value) || 0;
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency,
    maximumFractionDigits: compact ? 0 : 2
  }).format(numericValue);
};

export const number = (value = 0) => new Intl.NumberFormat('en-NZ').format(Number(value) || 0);

export const signedMoney = (value = 0, currency = 'USD') => {
  const numericValue = Number(value) || 0;
  const prefix = numericValue > 0 ? '+' : '';
  return `${prefix}${money(numericValue, currency)}`;
};

export const uid = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
