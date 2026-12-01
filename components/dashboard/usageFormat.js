export const integer = new Intl.NumberFormat('en-US');
export const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const latency = (value) => value == null ? '—' : `${Math.round(value)} ms`;
