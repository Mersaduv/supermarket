import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const localUploadsBase = "/uploads/products/food";

const categories = {
  food: {
    name: "مواد غذایی",
    slug: "food-supplies",
    description: "دسته اصلی مواد غذایی فروشگاهی و مصرف روزانه.",
    image: `${localUploadsBase}/rana-tomato-paste.jpg`,
    order: 1,
    showOnHome: true,
    homeOrder: 1,
  },
  beverages: {
    name: "نوشیدنی ها",
    slug: "beverages",
    description: "انواع نوشابه، انرژی زا و آبمیوه برای فروشگاه و پخش.",
    image: `${localUploadsBase}/pamir-cola-250ml.png`,
    order: 2,
    showOnHome: true,
    homeOrder: 2,
  },
  tomatoPaste: {
    name: "رب و کنسرو",
    slug: "tomato-paste-and-canned-food",
    description: "انواع رب گوجه و اقلام کنسروی پرمصرف.",
    image: `${localUploadsBase}/rana-tomato-paste.jpg`,
    order: 1,
  },
  beverageProducts: {
    name: "نوشابه، انرژی زا و آبمیوه",
    slug: "soft-drinks-energy-and-juice",
    description: "محصولات نوشیدنی سرد با گردش فروش بالا.",
    image: `${localUploadsBase}/shafa-pomegranate-juice.png`,
    order: 1,
  },
};

const products = [
  {
    name: "رب گوجه فرنگی رعنا قوطی 800 گرم",
    slug: "rana-tomato-paste-800g",
    description: `
      <p>رب گوجه فرنگی رعنا با رنگ طبیعی، غلظت مناسب و طعم متعادل برای مصرف خانگی، فروشگاهی و آشپزخانه های پخت مناسب است.</p>
      <ul>
        <li>بسته بندی قوطی فلزی مناسب نگهداری و پخش</li>
        <li>مناسب برای استفاده روزمره در غذاهای خانگی و رستورانی</li>
        <li>گزینه ای اقتصادی و شناخته شده برای سفارش دوره ای</li>
      </ul>
    `,
    imageUrls: [`${localUploadsBase}/rana-tomato-paste.jpg`],
    price: 145,
    bestSelling: true,
    categorySlug: categories.tomatoPaste.slug,
  },
  {
    name: "پامیر کولا 250 میلی لیتر",
    slug: "pamir-cola-250ml",
    description: `
      <p>نوشابه قوطی پامیر کولا با بسته بندی جمع وجور و مناسب فروش تکی، انتخابی خوب برای سوپرمارکت، فروشگاه محلی و سفارش مصرف سریع است.</p>
      <ul>
        <li>سایز کوچک و مناسب فروش روزانه</li>
        <li>برند شناخته شده در بازار افغانستان</li>
        <li>مناسب چیدمان یخچال فروشگاهی</li>
      </ul>
    `,
    imageUrls: [`${localUploadsBase}/pamir-cola-250ml.png`],
    price: 35,
    bestSelling: true,
    categorySlug: categories.beverageProducts.slug,
  },
  {
    name: "شفا انرژی درینک 250 میلی لیتر",
    slug: "shafa-energy-drink-250ml",
    description: `
      <p>نوشیدنی انرژی زا شفا در قوطی 250 میلی لیتری برای فروش فوری و قرارگیری در قفسه نوشیدنی های سرد گزینه ای کاربردی است.</p>
      <ul>
        <li>مناسب فروش تکی و نقطه ای</li>
        <li>ظاهر مدرن و قابل توجه در قفسه</li>
        <li>انتخاب مناسب برای تنوع بخش انرژی زا</li>
      </ul>
    `,
    imageUrls: [`${localUploadsBase}/shafa-energy-drink.jpg`],
    price: 50,
    bestSelling: true,
    categorySlug: categories.beverageProducts.slug,
  },
  {
    name: "شفا نوشیدنی انار گازدار 1.5 لیتر",
    slug: "shafa-pomegranate-drink-1-5l",
    description: `
      <p>نوشیدنی انار شفا با بطری 1.5 لیتری برای مصرف خانوادگی، فروشگاه های محلی و سفارش عمده گزینه ای اقتصادی و پرفروش است.</p>
      <ul>
        <li>بطری خانواده با حجم مناسب</li>
        <li>طعم میوه ای محبوب برای فروش سریع تر</li>
        <li>مناسب تکمیل تنوع آبمیوه و نوشیدنی در سایت</li>
      </ul>
    `,
    imageUrls: [`${localUploadsBase}/shafa-pomegranate-juice.png`],
    price: 85,
    bestSelling: false,
    categorySlug: categories.beverageProducts.slug,
  },
];

async function upsertCategory(data, parentId = null, level = 0) {
  return prisma.category.upsert({
    where: { slug: data.slug },
    update: {
      name: data.name,
      description: data.description,
      image: data.image,
      level,
      order: data.order ?? 0,
      isActive: true,
      showOnHome: Boolean(data.showOnHome),
      homeOrder: data.homeOrder ?? 0,
      parentId,
    },
    create: {
      name: data.name,
      slug: data.slug,
      description: data.description,
      image: data.image,
      level,
      order: data.order ?? 0,
      isActive: true,
      showOnHome: Boolean(data.showOnHome),
      homeOrder: data.homeOrder ?? 0,
      parentId,
    },
  });
}

async function main() {
  await prisma.product.deleteMany({
    where: {
      OR: [
        { slug: "tfng-masa-vr-vybrh-bdn-ghabl-shar-myny-masa-vr-azlat-v-svrt" },
        { name: { contains: "تفنگ ماساژور" } },
      ],
    },
  });

  await prisma.category.updateMany({
    data: {
      isActive: false,
      showOnHome: false,
    },
  });

  const foodCategory = await upsertCategory(categories.food, null, 0);
  const beveragesCategory = await upsertCategory(categories.beverages, null, 0);
  const tomatoPasteCategory = await upsertCategory(categories.tomatoPaste, foodCategory.id, 1);
  const beverageProductsCategory = await upsertCategory(
    categories.beverageProducts,
    beveragesCategory.id,
    1
  );

  const categoryIdBySlug = new Map([
    [categories.food.slug, foodCategory.id],
    [categories.beverages.slug, beveragesCategory.id],
    [categories.tomatoPaste.slug, tomatoPasteCategory.id],
    [categories.beverageProducts.slug, beverageProductsCategory.id],
  ]);

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        imageUrls: product.imageUrls,
        price: product.price,
        bestSelling: product.bestSelling,
        categoryId: categoryIdBySlug.get(product.categorySlug),
      },
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        imageUrls: product.imageUrls,
        price: product.price,
        bestSelling: product.bestSelling,
        categoryId: categoryIdBySlug.get(product.categorySlug),
      },
    });
  }

  const storedProducts = await prisma.product.findMany({
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
    orderBy: [{ bestSelling: "desc" }, { createdAt: "desc" }],
  });

  console.log(
    JSON.stringify(
      storedProducts.map((product) => ({
        name: product.name,
        slug: product.slug,
        category: product.category.name,
        image: product.imageUrls[0] ?? null,
      })),
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
