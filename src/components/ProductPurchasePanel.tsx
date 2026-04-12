"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { QuantitySelector } from "@/components/QuantitySelector";

type ProductPurchasePanelProps = {
  productId: string;
  slug: string;
  name: string;
  imageUrl?: string | null;
  categoryName?: string | null;
  unitPrice?: number | null;
};

export function ProductPurchasePanel({
  productId,
  slug,
  name,
  imageUrl,
  categoryName,
  unitPrice,
}: ProductPurchasePanelProps) {
  const { addItem, getItemQuantity, updateQuantity } = useCart();
  const [quantity, setQuantity] = useState(1);
  const currentCartQuantity = getItemQuantity(productId);
  const estimatedTotal = unitPrice ? unitPrice * quantity : null;

  useEffect(() => {
    if (currentCartQuantity > 0 && currentCartQuantity !== quantity) {
      setQuantity(currentCartQuantity);
    }
  }, [currentCartQuantity, quantity]);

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

  const handleRequestedQuantityChange = (nextQuantity: number) => {
    if (nextQuantity < 1) {
      setQuantity(1);

      if (currentCartQuantity > 0) {
        updateQuantity(productId, 0);
      }

      return;
    }

    setQuantity(nextQuantity);

    if (currentCartQuantity > 0) {
      updateQuantity(productId, nextQuantity);
    }
  };

  return (
    <div className="rounded-[28px] border border-stone-200 bg-white/90 p-6 shadow-xl shadow-stone-200/70">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-stone-500">روش سفارش</p>
          <h2 className="mt-1 text-2xl font-bold text-stone-900">ثبت از طریق سبد خرید</h2>
        </div>
        <div className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
          مناسب سفارش عمده
        </div>
      </div>

      <div className="grid gap-4 rounded-3xl bg-stone-50 p-4 text-sm text-stone-600 md:grid-cols-2">
        <div>
          <p className="font-medium text-stone-500">قیمت هر واحد</p>
          <p className="mt-1 text-lg font-bold text-stone-900">
            {unitPrice
              ? `${new Intl.NumberFormat("fa-IR").format(unitPrice)} افغانی`
              : "پس از ثبت سفارش هماهنگ می‌شود"}
          </p>
        </div>
        <div>
          <p className="font-medium text-stone-500">تکمیل سفارش</p>
          <p className="mt-1 leading-7">
            ابتدا کالا را به سبد اضافه کنید، سپس از داخل سبد شماره تماس و مبلغ کل سفارش را ثبت کنید.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex w-full flex-col gap-3">
          {currentCartQuantity > 0 ? (
            <div className="w-full">
              <QuantitySelector
                label=""
                quantity={quantity}
                onChange={handleRequestedQuantityChange}
                emphasis="product"
                allowZero
                helperText={
                  estimatedTotal
                    ? `مجموع قیمت این تعداد: ${new Intl.NumberFormat("fa-IR").format(estimatedTotal)} افغانی`
                    : "مبلغ نهایی در مرحله تکمیل سفارش ثبت می‌شود."
                }
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full rounded-2xl bg-amber-600 px-5 py-3 font-semibold text-white shadow-lg shadow-amber-900/15 transition-colors hover:bg-amber-700"
            >
              افزودن به سبد خرید
            </button>
          )}

          <Link
            href="/cart"
            className="inline-flex items-center justify-center rounded-2xl border border-stone-300 px-5 py-3 font-semibold text-stone-700 transition-colors hover:border-stone-400 hover:bg-stone-50"
          >
            مشاهده سبد و تکمیل سفارش
          </Link>
        </div>
      </div>
    </div>
  );
}
