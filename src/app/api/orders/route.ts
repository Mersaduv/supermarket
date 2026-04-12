import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { buildOrderSummary, serializeOrder, type CheckoutItemInput } from "@/lib/orders";

const iranPhonePattern = /^09\d{9}$/;
const afghanPhonePattern = /^07\d{8}$/;

function isValidCustomerPhone(phone: string) {
  return iranPhonePattern.test(phone) || afghanPhonePattern.test(phone);
}

function normalizeCheckoutItems(items: CheckoutItemInput[]) {
  const quantities = new Map<string, number>();

  for (const item of items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("INVALID_ITEMS");
    }

    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return Array.from(quantities.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      items?: CheckoutItemInput[];
      desiredPrice?: number;
      customerName?: string;
      customerPhone?: string;
      notes?: string;
      userId?: string;
    };

    const items = Array.isArray(body.items) ? body.items : [];
    const desiredPrice = Number(body.desiredPrice);
    const customerPhone = body.customerPhone?.trim() ?? "";
    const customerName = body.customerName?.trim() || "مشتری";
    const notes = body.notes?.trim() || null;
    const userId = body.userId?.trim() || undefined;

    if (items.length === 0 || !customerPhone || !Number.isFinite(desiredPrice)) {
      return NextResponse.json(
        { error: "تمام فیلدهای الزامی را تکمیل کنید" },
        { status: 400 }
      );
    }

    if (desiredPrice <= 0) {
      return NextResponse.json(
        { error: "مبلغ سفارش باید بیشتر از صفر باشد" },
        { status: 400 }
      );
    }

    if (!isValidCustomerPhone(customerPhone)) {
      return NextResponse.json(
        { error: "شماره تماس باید با 09 یا 07 شروع شود و معتبر باشد" },
        { status: 400 }
      );
    }

    let normalizedItems: CheckoutItemInput[];

    try {
      normalizedItems = normalizeCheckoutItems(items);
    } catch {
      return NextResponse.json(
        { error: "اقلام سبد خرید معتبر نیستند" },
        { status: 400 }
      );
    }

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: normalizedItems.map((item) => item.productId),
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        imageUrls: true,
      },
    });

    if (products.length !== normalizedItems.length) {
      return NextResponse.json(
        { error: "بعضی از محصولات سبد خرید دیگر در دسترس نیستند" },
        { status: 400 }
      );
    }

    const productMap = new Map(products.map((product) => [product.id, product]));

    const orderItems = normalizedItems.map((item) => {
      const product = productMap.get(item.productId);

      if (!product) {
        throw new Error("MISSING_PRODUCT");
      }

      const unitPrice = product.price ?? null;
      const totalPrice = unitPrice ? unitPrice * item.quantity : 0;

      return {
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        productImage: product.imageUrls[0] ?? null,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      };
    });

    const summary = buildOrderSummary(orderItems);

    let user;
    if (!userId) {
      user = await prisma.user.findFirst({
        where: { phone: customerPhone },
      });

      if (!user) {
        try {
          const hashedPassword = await bcrypt.hash(customerPhone, 10);
          const emailPrefix = customerPhone.replace(/\D/g, "");
          const timestamp = Date.now();
          const randomEmail = `customer_${emailPrefix}_${timestamp}@temp.com`;

          user = await prisma.user.create({
            data: {
              name: customerName,
              email: randomEmail,
              password: hashedPassword,
              phone: customerPhone,
              role: "USER",
            },
          });
        } catch (createError: unknown) {
          if (
            createError &&
            typeof createError === "object" &&
            "code" in createError &&
            createError.code === "P2002"
          ) {
            user = await prisma.user.findFirst({
              where: { phone: customerPhone },
            });
          } else {
            throw createError;
          }
        }
      }
    } else {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });
    }

    const order = await prisma.order.create({
      data: {
        productId: summary.productId,
        productName: summary.productName,
        quantity: summary.totalQuantity,
        totalItems: summary.totalItems,
        desiredPrice,
        customerName: user?.name ?? customerName,
        customerPhone,
        notes,
        userId: user?.id ?? userId ?? null,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "سفارش با موفقیت ثبت شد",
        order: serializeOrder(order),
        userId: user?.id ?? userId,
        userPhone: customerPhone,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Error creating order:", error);

    return NextResponse.json(
      { error: "خطا در ثبت سفارش" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {};

    if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status as OrderStatus;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          items: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders: orders.map((order) => serializeOrder(order)),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "خطا در دریافت سفارشات" },
      { status: 500 }
    );
  }
}
