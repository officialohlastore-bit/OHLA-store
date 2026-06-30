export function formatPrice(price: number) {
  return `OMR ${(Math.round(price * 1000) / 1000).toFixed(3)}`;
}
