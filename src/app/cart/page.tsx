import { CartPageClient } from "@/components/CartPageClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "تکمیل سفارش محصولات و ثبت شماره تماس و مبلغ سفارش",
};

export default function CartPage() {
  return <CartPageClient />;
}
