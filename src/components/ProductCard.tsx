"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { useCart } from "@/contexts/CartContext";

interface ProductCardProps {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrls: string[] | string;
  category: {
    id: string;
    name: string;
    slug: string;
    parent?: {
      id: string;
      name: string;
      slug: string;
      level: number;
    } | null;
  };
  price?: number | null;
  bestSelling?: boolean;
  createdAt?: string;
}

function getPlainTextDescription(description: string) {
  return description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function ProductCard({
  id,
  slug,
  name,
  description,
  imageUrls,
  category,
  price,
  bestSelling = false,
}: ProductCardProps) {
  const { getItemQuantity } = useCart();
  const imageUrl = Array.isArray(imageUrls)
    ? imageUrls.length > 0
      ? imageUrls[0]
      : undefined
    : imageUrls || undefined;
  const plainDescription = getPlainTextDescription(description);
  const currentQuantity = getItemQuantity(id);

  return (
    <article className="group overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-[0_16px_42px_-26px_rgba(15,23,42,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-24px_rgba(15,23,42,0.35)]">
      <Link href={`/products/${slug}`} prefetch={true} className="block">
        <div className="relative h-52 overflow-hidden bg-stone-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-stone-400">
              <div className="text-center">
                <svg className="mx-auto mb-3 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-sm">تصویر محصول ثبت نشده است</p>
              </div>
            </div>
          )}

          {bestSelling ? (
            <div className="absolute right-3 top-3">
              <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                پرفروش
              </span>
            </div>
          ) : null}
        </div>
      </Link>

      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {category.name}
          </span>
          <div className="min-w-[132px] rounded-[22px] border border-sky-100 bg-[linear-gradient(135deg,rgba(239,246,255,0.98),rgba(224,242,254,0.9))] px-3.5 py-3 text-left shadow-[0_16px_30px_-24px_rgba(2,132,199,0.55)] ring-1 ring-sky-100/80">
            <span className="block text-[11px] font-semibold tracking-[0.08em] text-sky-600">
              قیمت هر واحد
            </span>
            <span className="mt-1.5 block text-lg font-extrabold leading-none text-sky-950">
              {price ? `${new Intl.NumberFormat("fa-IR").format(price)} افغانی` : "استعلام قیمت"}
            </span>
          </div>
        </div>

        <Link href={`/products/${slug}`} prefetch={true} className="block">
          <h3 className="line-clamp-2 text-lg font-bold leading-8 text-stone-900 transition-colors group-hover:text-emerald-700">
            {name}
          </h3>
        </Link>

        <p className="line-clamp-2 text-sm leading-7 text-stone-500">
          {plainDescription.length > 110
            ? `${plainDescription.slice(0, 110)}...`
            : plainDescription || "مشاهده جزئیات، قیمت هر واحد و ثبت سفارش از طریق سبد خرید."}
        </p>

        <div className={`flex gap-3 ${currentQuantity > 0 ? "flex-col" : "flex-col sm:flex-row"}`}>
          <AddToCartButton
            productId={id}
            slug={slug}
            name={name}
            imageUrl={imageUrl}
            categoryName={category.name}
            unitPrice={price}
            className={currentQuantity > 0 ? "w-full" : "flex-1"}
            compact
          />
          <Link
            href={`/products/${slug}`}
            prefetch={true}
            className={`inline-flex items-center justify-center rounded-2xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:border-stone-400 hover:bg-stone-100 ${
              currentQuantity > 0 ? "w-full" : "flex-1"
            }`}
          >
            مشاهده جزئیات
          </Link>
        </div>
      </div>
    </article>
  );
}
