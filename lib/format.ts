const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('en-IN');

export function formatINR(amount: number, showDecimals = false): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const formatted = showDecimals
    ? inrDecimalFormatter.format(abs)
    : inrFormatter.format(Math.round(abs));
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatINRCompact(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}k`;
  }
  return `₹${amount}`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 10) return mobile;
  const last4 = digits.slice(-4);
  const first2 = digits.slice(-10, -8);
  return `+91 ${first2}XXXX${last4}`;
}
