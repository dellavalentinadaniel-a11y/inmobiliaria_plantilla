/** Precio con su moneda: "US$ 245.000" para dólares y "$ 650.000" para pesos. */
export const formatPrice = (price: number, currency?: 'USD' | 'ARS') =>
  `${currency === 'USD' ? 'US$' : '$'} ${Number(price || 0).toLocaleString('es-AR')}`;
