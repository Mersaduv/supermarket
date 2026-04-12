"use client";

import { useCart } from "@/contexts/CartContext";
import { QuantitySelector } from "@/components/QuantitySelector";

type AddToCartButtonProps = {
  productId: string;
  slug: string;
  name: string;
  imageUrl?: string | null;
  categoryName?: string | null;
  unitPrice?: number | null;
  quantity?: number;
  className?: string;
  compact?: boolean;
};

export function AddToCartButton({
  productId,
  slug,
  name,
  imageUrl,
  categoryName,
  unitPrice,
  quantity = 1,
  className = "",
  compact = false,
}: AddToCartButtonProps) {
  const { addItem, getItemQuantity, updateQuantity } = useCart();
  const currentQuantity = getItemQuantity(productId);

  const handleAddToCart = () => {
    addItem(
      {
        productId,
        slug,
        name,
        imageUrl,
        categoryName,
        unitPrice,
      },
      quantity
    );
  };

  if (currentQuantity > 0) {
    return (
      <div className={className}>
        <QuantitySelector
          label=""
          quantity={currentQuantity}
          onChange={(nextQuantity) => updateQuantity(productId, nextQuantity)}
          compact={compact}
          allowZero
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      className={`inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-200 ${
        compact ? "px-3 py-2 text-sm" : "px-5 py-3"
      } bg-amber-600 text-white shadow-lg shadow-amber-900/15 hover:bg-amber-700 ${className}`}
    >
      {compact ? "افزودن" : "افزودن به سبد خرید"}
    </button>
  );
}
