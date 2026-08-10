export interface Entities {
  orderId?: string;
  promoCode?: string;
  percentage?: number;
}

export function extractEntities(message: string): Entities {
  const text = message.trim();

  // Order ID (e.g. ORD12345)
  const orderIdMatch = text.match(/\bFL-\d+\b/i);

  // Promo code (e.g. PETAL10)
 const promoCodeMatch = text.match(/\b(?:PETAL|FLOWER|SAVE)\d+\b/i);

  // Percentage (e.g. 25%)
  const percentageMatch = text.match(/(\d+)\s?%/);

  return {
    orderId: orderIdMatch?.[0],
    promoCode: promoCodeMatch?.[0],
    percentage: percentageMatch
      ? Number(percentageMatch[1])
      : undefined,
  };
}
