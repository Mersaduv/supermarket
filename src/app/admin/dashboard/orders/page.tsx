"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productSlug?: string | null;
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
  customerName: string;
  customerPhone: string;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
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

const statusOptions = [
  { value: "PENDING", label: "در انتظار" },
  { value: "CONFIRMED", label: "تأیید شده" },
  { value: "PREPARING", label: "در حال آماده‌سازی" },
  { value: "READY", label: "آماده" },
  { value: "DELIVERED", label: "تحویل داده شده" },
  { value: "CANCELLED", label: "لغو شده" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const url = selectedStatus ? `/api/orders?status=${selectedStatus}&limit=100` : "/api/orders?limit=100";

      const response = await fetch(url);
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
  }, [selectedStatus]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (orderId: string, status: string, notes: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, notes }),
      });

      const data = (await response.json()) as {
        error?: string;
        order?: Order;
      };

      if (response.ok && data.order) {
        setOrders((currentOrders) =>
          currentOrders.map((order) => (order.id === orderId ? data.order! : order))
        );
        setEditingOrder(null);
        setNewStatus("");
        setNewNotes("");
      } else {
        setError(data.error || "خطا در به‌روزرسانی سفارش");
      }
    } catch (updateError) {
      console.error("Error updating order:", updateError);
      setError("خطا در به‌روزرسانی سفارش");
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fa-IR");
  };

  const handleEditOrder = (order: Order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
    setNewNotes(order.notes || "");
  };

  const handleSaveOrder = () => {
    if (editingOrder) {
      updateOrderStatus(editingOrder.id, newStatus, newNotes);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">مدیریت سفارشات</h1>
              <p className="text-gray-600 mt-1">سفارش‌های ثبت‌شده از طریق سبد خرید و فرم نهایی‌سازی</p>
            </div>

            <div>
              <select
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">همه سفارشات</option>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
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
          {orders.length === 0 ? (
            <div className="p-10 text-center">
              <svg className="mx-auto mb-4 h-16 w-16 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <h3 className="text-lg font-medium text-stone-900 mb-2">هیچ سفارشی یافت نشد</h3>
              <p className="text-stone-500">هنوز سفارشی ثبت نشده است</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {orders.map((order) => (
                <div key={order.id} className="p-6 transition-colors hover:bg-stone-50">
                  {editingOrder?.id === order.id ? (
                    <div className="space-y-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <h3 className="text-lg font-semibold text-stone-900">{order.productName}</h3>
                        <div className="flex gap-2">
                          <Button onClick={handleSaveOrder} className="bg-green-600 hover:bg-green-700">
                            ذخیره
                          </Button>
                          <Button variant="outline" onClick={() => setEditingOrder(null)}>
                            انصراف
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">وضعیت</label>
                          <select
                            value={newStatus}
                            onChange={(event) => setNewStatus(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                          >
                            {statusOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">توضیحات</label>
                          <textarea
                            value={newNotes}
                            onChange={(event) => setNewNotes(event.target.value)}
                            rows={4}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                            placeholder="توضیحات اضافی..."
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-semibold text-stone-900">{order.productName}</h3>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[order.status as keyof typeof statusColors]}`}>
                              {statusLabels[order.status as keyof typeof statusLabels]}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-stone-600">
                            مشتری: {order.customerName} - {order.customerPhone}
                          </p>
                          {order.user ? (
                            <p className="text-sm text-stone-500">
                              کاربر: {order.user.name} ({order.user.email})
                            </p>
                          ) : null}
                        </div>
                        <Button onClick={() => handleEditOrder(order)} variant="outline" size="sm">
                          ویرایش
                        </Button>
                      </div>

                      <div className="grid gap-4 text-sm text-stone-600 md:grid-cols-5">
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
                        <div>
                          <span className="font-medium">آخرین بروزرسانی:</span>
                          <span className="mr-2">{formatDate(order.updatedAt)}</span>
                        </div>
                      </div>

                      <div className="grid gap-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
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
                                  <a
                                    href={`/products/${item.productSlug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 inline-flex font-semibold text-emerald-700 hover:text-emerald-800"
                                  >
                                    مشاهده محصول
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {order.notes ? (
                        <div className="rounded-2xl bg-stone-100 px-4 py-3">
                          <span className="font-medium text-stone-700">توضیحات:</span>
                          <p className="mt-1 text-stone-600">{order.notes}</p>
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
