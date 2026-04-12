"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { QuantitySelector } from "@/components/QuantitySelector";

type ReceiptOrder = {
  id: string;
  productName: string;
  quantity: number;
  totalItems: number;
  desiredPrice: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    productSlug?: string | null;
    productImage?: string | null;
    quantity: number;
    unitPrice?: number | null;
    totalPrice: number;
  }>;
};

const iranPhonePattern = /^09\d{9}$/;
const afghanPhonePattern = /^07\d{8}$/;

function formatCurrency(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} افغانی`;
}

export function CartPageClient() {
  const { data: session } = useSession();
  const { items, totalQuantity, totalItems, estimatedTotal, updateQuantity, removeItem, clearCart } =
    useCart();
  const [customerPhone, setCustomerPhone] = useState("");
  const [desiredPrice, setDesiredPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [receipt, setReceipt] = useState<ReceiptOrder | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      setDesiredPrice("");
      return;
    }

    if (estimatedTotal > 0) {
      setDesiredPrice(Math.round(estimatedTotal).toString());
    }
  }, [estimatedTotal, items.length]);

  const validatePhone = (phone: string) => {
    return iranPhonePattern.test(phone) || afghanPhonePattern.test(phone);
  };

  const handlePhoneChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "");

    if (digitsOnly === "" || digitsOnly.startsWith("0")) {
      setCustomerPhone(digitsOnly.slice(0, 11));
      setSubmitMessage("");
    }
  };

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (items.length === 0) {
      setSubmitMessage("سبد خرید شما خالی است.");
      return;
    }

    if (!validatePhone(customerPhone.trim())) {
      setSubmitMessage("شماره تماس معتبر وارد کنید.");
      return;
    }

    const finalPrice = Number(desiredPrice);
    if (!Number.isFinite(finalPrice) || finalPrice <= 0) {
      setSubmitMessage("مبلغ کل سفارش باید معتبر و بیشتر از صفر باشد.");
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          desiredPrice: finalPrice,
          customerName: session?.user?.name || "مشتری",
          customerPhone: customerPhone.trim(),
          notes: notes.trim(),
          userId: (session?.user as { id?: string } | undefined)?.id,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        order?: ReceiptOrder;
        userPhone?: string;
      };

      if (!response.ok || !data.order) {
        setSubmitMessage(data.error || "خطا در ثبت سفارش");
        return;
      }

      setReceipt(data.order);
      clearCart();
      setCustomerPhone("");
      setDesiredPrice("");
      setNotes("");

      if (data.userPhone && !(session?.user as { id?: string } | undefined)?.id) {
        try {
          await signIn("phone", {
            phone: data.userPhone,
            redirect: false,
          });
        } catch (signInError) {
          console.error("Auto sign-in error:", signInError);
        }
      }
    } catch (error) {
      console.error("Error submitting cart order:", error);
      setSubmitMessage("خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="container mx-auto px-4 py-10">
          <div className="mx-auto max-w-3xl rounded-[32px] border border-emerald-200 bg-white p-8 shadow-xl shadow-emerald-100/70">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                <svg className="h-10 w-10 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-stone-900">سفارش شما ثبت شد</h1>
              <p className="mt-2 text-stone-600">
                شماره پیگیری شما <span className="font-bold text-emerald-700">#{receipt.id.slice(-8)}</span> است.
              </p>
              <p className="mt-2 text-sm text-stone-500">
                تیم فروش برای هماهنگی نهایی و تایید مبلغ با شما تماس خواهد گرفت.
              </p>
            </div>

            <div className="grid gap-4 rounded-3xl bg-stone-50 p-5 md:grid-cols-3">
              <div>
                <p className="text-sm text-stone-500">تعداد اقلام</p>
                <p className="mt-1 text-xl font-bold text-stone-900">
                  {new Intl.NumberFormat("fa-IR").format(receipt.totalItems)}
                </p>
              </div>
              <div>
                <p className="text-sm text-stone-500">جمع تعداد</p>
                <p className="mt-1 text-xl font-bold text-stone-900">
                  {new Intl.NumberFormat("fa-IR").format(receipt.quantity)}
                </p>
              </div>
              <div>
                <p className="text-sm text-stone-500">مبلغ ثبت‌شده</p>
                <p className="mt-1 text-xl font-bold text-stone-900">
                  {formatCurrency(receipt.desiredPrice)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {receipt.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{item.productName}</p>
                    <p className="mt-1 text-sm text-stone-500">
                      {new Intl.NumberFormat("fa-IR").format(item.quantity)} عدد
                    </p>
                  </div>
                  <div className="text-sm text-stone-500 md:text-left">
                    <p>مجموع این تعداد: {item.unitPrice ? formatCurrency(item.totalPrice) : "نیازمند استعلام"}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 md:flex-row">
              <Link
                href="/products"
                className="inline-flex flex-1 items-center justify-center rounded-2xl bg-emerald-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                ادامه مشاهده محصولات
              </Link>
              <Link
                href="/profile"
                className="inline-flex flex-1 items-center justify-center rounded-2xl border border-stone-300 px-5 py-3 font-semibold text-stone-700 transition-colors hover:bg-stone-100"
              >
                مشاهده سفارش‌های من
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-[linear-gradient(135deg,#1f3b2c_0%,#355d42_48%,#d69f3a_100%)] py-12 text-white">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70">
                سبد خرید عمده
              </p>
              <h1 className="mt-3 text-4xl font-bold leading-tight">نهایی‌سازی سفارش تامین مواد غذایی</h1>
              <p className="mt-4 text-white/80">
                محصولات را در سبد جمع کنید، تعداد هر قلم را دقیق تنظیم کنید، سپس شماره تماس و مبلغ کل سفارش را ثبت کنید.
              </p>
            </div>
            <div className="grid gap-3 rounded-[28px] bg-white/10 p-5 backdrop-blur-sm sm:grid-cols-3">
              <div>
                <p className="text-sm text-white/70">تعداد اقلام</p>
                <p className="mt-2 text-2xl font-bold">{new Intl.NumberFormat("fa-IR").format(totalItems)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70">جمع تعداد</p>
                <p className="mt-2 text-2xl font-bold">{new Intl.NumberFormat("fa-IR").format(totalQuantity)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70">مجموع قیمت واحدها</p>
                <p className="mt-2 text-xl font-bold">
                  {estimatedTotal > 0 ? formatCurrency(estimatedTotal) : "بر اساس استعلام"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {items.length === 0 ? (
          <div className="mx-auto max-w-3xl rounded-[30px] border border-stone-200 bg-white p-10 text-center shadow-lg shadow-stone-200/60">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
              <svg className="h-8 w-8 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8l-1.5 5h13.5M8 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-stone-900">سبد خرید شما خالی است</h2>
            <p className="mt-3 text-stone-600">
              برای ثبت سفارش، ابتدا محصولات مورد نظر را به سبد خرید اضافه کنید.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-amber-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-amber-700"
            >
              بازگشت به محصولات
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)]">
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="overflow-hidden rounded-[30px] border border-stone-200 bg-white shadow-lg shadow-stone-200/45"
                >
                  <div className="grid gap-5 p-5 xl:grid-cols-[140px_minmax(0,1fr)_300px]">
                    <div className="relative h-32 overflow-hidden rounded-2xl bg-stone-100">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-stone-400">
                          بدون تصویر
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          تامین سفارش سازمانی
                        </span>
                        {item.categoryName ? (
                          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                            {item.categoryName}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-3 text-xl font-bold text-stone-900">{item.name}</h2>
                      <p className="mt-2 text-sm leading-7 text-stone-500">
                        {item.unitPrice
                          ? `قیمت هر واحد: ${formatCurrency(item.unitPrice)}`
                          : "قیمت نهایی این محصول پس از ثبت سفارش و هماهنگی مشخص می‌شود."}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                        <div className="rounded-2xl bg-stone-100 px-4 py-2 text-stone-700">
                          جمع این قلم:{" "}
                          <span className="font-bold text-stone-900">
                            {item.unitPrice ? formatCurrency(item.unitPrice * item.quantity) : "نیازمند استعلام"}
                          </span>
                        </div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                          مشاهده جزئیات محصول
                        </Link>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-[26px] bg-stone-50 p-4">
                      <QuantitySelector
                        label="تعداد این قلم"
                        quantity={item.quantity}
                        onChange={(nextQuantity) => updateQuantity(item.productId, nextQuantity)}
                        compact
                      />

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        حذف از سبد
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="sticky top-32 overflow-hidden rounded-[30px] border border-stone-200 bg-white shadow-xl shadow-stone-200/60">
                <div className="border-b border-stone-200 bg-stone-50 px-6 py-5">
                  <h2 className="text-2xl font-bold text-stone-900">تکمیل سفارش</h2>
                  <p className="mt-2 text-sm leading-7 text-stone-600">
                    پرداخت آنلاین فعال نیست. فقط اطلاعات سفارش ثبت می‌شود تا برای تایید نهایی با شما تماس گرفته شود.
                  </p>
                </div>

                <div className="space-y-3 border-b border-stone-200 px-6 py-5 text-sm text-stone-600">
                  <div className="flex items-center justify-between">
                    <span>تعداد اقلام</span>
                    <span className="font-bold text-stone-900">
                      {new Intl.NumberFormat("fa-IR").format(totalItems)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>جمع تعداد</span>
                    <span className="font-bold text-stone-900">
                      {new Intl.NumberFormat("fa-IR").format(totalQuantity)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>مجموع قیمت واحدها</span>
                    <span className="font-bold text-stone-900">
                      {estimatedTotal > 0 ? formatCurrency(estimatedTotal) : "بر اساس استعلام"}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-5 px-6 py-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-stone-700">شماره تماس</label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(event) => handlePhoneChange(event.target.value)}
                      className="w-full rounded-2xl border border-stone-300 px-4 py-3 text-center focus:border-emerald-600 focus:outline-none"
                      placeholder="09xxxxxxxxx یا 07xxxxxxxx"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-stone-700">مبلغ کل سفارش</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={desiredPrice}
                      onChange={(event) => {
                        setDesiredPrice(event.target.value);
                        setSubmitMessage("");
                      }}
                      className="w-full rounded-2xl border border-stone-300 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                      placeholder={estimatedTotal > 0 ? estimatedTotal.toString() : "مبلغ توافقی شما"}
                    />
                    <p className="mt-2 text-xs leading-6 text-stone-500">
                      این مبلغ برای ثبت درخواست شما ذخیره می‌شود و در تماس بعدی قابل هماهنگی است.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-stone-700">توضیحات سفارش</label>
                    <textarea
                      value={notes}
                      onChange={(event) => {
                        setNotes(event.target.value);
                        setSubmitMessage("");
                      }}
                      rows={4}
                      className="w-full rounded-2xl border border-stone-300 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                      placeholder="اگر توضیحی درباره بسته‌بندی، زمان تماس یا جزئیات سفارش دارید اینجا بنویسید."
                    />
                  </div>

                  {submitMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {submitMessage}
                    </div>
                  ) : null}

                  <div className="grid gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full rounded-2xl bg-emerald-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
                    </button>

                    <button
                      type="button"
                      onClick={clearCart}
                      className="w-full rounded-2xl border border-stone-300 px-5 py-3 font-semibold text-stone-700 transition-colors hover:bg-stone-100"
                    >
                      پاک کردن سبد
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
