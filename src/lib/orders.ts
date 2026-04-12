type OrderItemShape = {
  id?: string;
  productId: string;
  productName: string;
  productSlug?: string | null;
  productImage?: string | null;
  quantity: number;
  unitPrice?: number | null;
  totalPrice: number;
};

type OrderShape = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalItems?: number | null;
  desiredPrice: number;
  customerName: string;
  customerPhone: string;
  status: string;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  userId?: string | null;
  items?: OrderItemShape[];
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
};

export type CheckoutItemInput = {
  productId: string;
  quantity: number;
};

export function buildOrderSummary(items: OrderItemShape[]) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalItems = items.length;
  const totalReferencePrice = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const firstItem = items[0];

  const productName =
    totalItems <= 1
      ? (firstItem?.productName ?? "سفارش مشتری")
      : `${firstItem?.productName ?? "سفارش مشتری"} و ${totalItems - 1} قلم دیگر`;

  return {
    productId: firstItem?.productId ?? "cart-order",
    productName,
    totalQuantity,
    totalItems,
    totalReferencePrice,
  };
}

export function serializeOrder<T extends OrderShape>(order: T) {
  const items =
    order.items && order.items.length > 0
      ? order.items.map((item) => ({
          id: item.id ?? `${order.id}-${item.productId}`,
          productId: item.productId,
          productName: item.productName,
          productSlug: item.productSlug ?? null,
          productImage: item.productImage ?? null,
          quantity: item.quantity,
          unitPrice: item.unitPrice ?? null,
          totalPrice: item.totalPrice,
        }))
      : [
          {
            id: `${order.id}-legacy-item`,
            productId: order.productId,
            productName: order.productName,
            productSlug: null,
            productImage: null,
            quantity: order.quantity,
            unitPrice:
              order.quantity > 0 ? Number((order.desiredPrice / order.quantity).toFixed(2)) : null,
            totalPrice: order.desiredPrice,
          },
        ];

  return {
    ...order,
    totalItems: order.totalItems ?? items.length,
    items,
  };
}
