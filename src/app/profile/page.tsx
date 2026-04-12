"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productSlug?: string | null;
  productImage?: string | null;
  quantity: number;
  unitPrice?: number | null;
  totalPrice: number;
}

interface Order {
  id: string;
  productName: string;
  quantity: number;
  totalItems: number;
  desiredPrice: number;
  status: string;
  createdAt: string;
  notes?: string | null;
  items: OrderItem[];
}

const statusLabels = {
  PENDING: "در انتظار",
  CONFIRMED: "تأیید شده",
  PREPARING: "در حال آماده‌سازی",
  READY: "آماده",
  DELIVERED: "تحویل داده شده",
  CANCELLED: "لغو شده",
};

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-purple-100 text-purple-800",
  READY: "bg-green-100 text-green-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    const userId = (session?.user as { id?: string })?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/orders?userId=${userId}&limit=50`);
      const data = (await response.json()) as {
        orders?: Order[];
        error?: string;
      };

      if (response.ok) {
        setOrders(data.orders || []);
      } else {
        setError(data.error || "خطا در دریافت سفارشات");
      }
    } catch (fetchError) {
      console.error("Error fetching orders:", fetchError);
      setError("خطا در دریافت سفارشات");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    const userId = (session?.user as { id?: string })?.id;
    if (status === "authenticated" && userId) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [status, session, fetchOrders]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fa-IR");
  };

  const handleLogout = async () => {
    try {
      window.dispatchEvent(new CustomEvent("closeMobileMenu"));
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });

      await signOut({ redirect: false });
      router.push("/");
    } catch (logoutError) {
      console.error("Logout error:", logoutError);
    }
  };

  if (loading || status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">دسترسی محدود</h2>
          <p className="text-gray-600 mb-6">برای مشاهده سفارشات خود لطفاً وارد حساب کاربری خود شوید</p>
          <Link
            href="/admin/login"
            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            ورود به حساب کاربری
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-[linear-gradient(135deg,#1f3b2c_0%,#355d42_48%,#d69f3a_100%)] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">پروفایل من</h1>
              <p className="mt-2 text-white/80">پیگیری سفارش‌های ثبت‌شده از طریق سبد خرید</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors backdrop-blur-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              خروج
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {error ? (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[30px] border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-200 p-6">
            <h2 className="text-xl font-bold text-stone-800">سفارش‌های من</h2>
            <p className="mt-1 text-stone-600">تمام سفارش‌هایی که از طریق سبد خرید نهایی کرده‌اید</p>
          </div>

          {orders.length === 0 ? (
            <div className="p-10 text-center">
              <svg className="mx-auto mb-4 h-16 w-16 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <h3 className="text-lg font-medium text-stone-900 mb-2">هنوز سفارشی ثبت نکرده‌اید</h3>
              <p className="mb-4 text-stone-500">برای ثبت سفارش، ابتدا محصولات مورد نظر خود را به سبد خرید اضافه کنید.</p>
              <div className="flex justify-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center rounded-2xl bg-emerald-700 px-4 py-2 text-white transition-colors hover:bg-emerald-800"
                >
                  مشاهده محصولات
                </Link>
                <Link
                  href="/cart"
                  className="inline-flex items-center rounded-2xl border border-stone-300 px-4 py-2 text-stone-700 transition-colors hover:bg-stone-100"
                >
                  مشاهده سبد خرید
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {orders.map((order) => (
                <div key={order.id} className="p-6 transition-colors hover:bg-stone-50">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-semibold text-stone-900">{order.productName}</h3>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[order.status as keyof typeof statusColors]}`}>
                          {statusLabels[order.status as keyof typeof statusLabels]}
                        </span>
                      </div>

                      <div className="grid gap-4 text-sm text-stone-600 md:grid-cols-4">
                        <div>
                          <span className="font-medium">تعداد اقلام:</span>
                          <span className="mr-2">{new Intl.NumberFormat("fa-IR").format(order.totalItems)}</span>
                        </div>
                        <div>
                          <span className="font-medium">جمع تعداد:</span>
                          <span className="mr-2">{new Intl.NumberFormat("fa-IR").format(order.quantity)}</span>
                        </div>
                        <div>
                          <span className="font-medium">مبلغ ثبت‌شده:</span>
                          <span className="mr-2">{formatPrice(order.desiredPrice)} AFN</span>
                        </div>
                        <div>
                          <span className="font-medium">تاریخ سفارش:</span>
                          <span className="mr-2">{formatDate(order.createdAt)}</span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                              <div>
                                <p className="font-semibold text-stone-900">{item.productName}</p>
                                <p className="mt-1 text-sm text-stone-500">
                                  {new Intl.NumberFormat("fa-IR").format(item.quantity)} عدد
                                </p>
                              </div>
                              <div className="text-sm text-stone-500 md:text-left">
                                <p>
                                  {item.unitPrice
                                    ? `مجموع این تعداد: ${formatPrice(item.totalPrice)} AFN`
                                    : "قیمت هر واحد این قلم ثبت نشده است"}
                                </p>
                                {item.productSlug ? (
                                  <Link
                                    href={`/products/${item.productSlug}`}
                                    className="mt-1 inline-flex font-semibold text-emerald-700 hover:text-emerald-800"
                                  >
                                    مشاهده محصول
                                  </Link>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {order.notes ? (
                        <div className="mt-4 rounded-2xl bg-stone-100 px-4 py-3">
                          <span className="font-medium text-stone-700">توضیحات:</span>
                          <p className="mt-1 text-stone-600">{order.notes}</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
