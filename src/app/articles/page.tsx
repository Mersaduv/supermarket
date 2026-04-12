import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "مقالات و راهنماها - شرکت مرصاد لمیتد",
  description: "مجموعه مقالات و راهنماهای کاربردی برای خرید و تامین اقلام غذایی.",
  openGraph: {
    title: "مقالات و راهنماها - شرکت مرصاد لمیتد",
    description: "مجموعه مقالات و راهنماهای کاربردی برای خرید و تامین اقلام غذایی.",
    type: "website",
    locale: "fa_IR",
  },
};

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h1 className="mb-6 text-4xl font-bold text-gray-900">مقالات و راهنماها</h1>
            <p className="mx-auto max-w-3xl text-xl leading-relaxed text-gray-600">
              در این بخش می‌توانید راهنماهای کاربردی مرتبط با خرید، تامین و انتخاب بهتر محصولات غذایی را
              مطالعه کنید.
            </p>
          </div>

          {articles.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mb-4 text-6xl">📝</div>
              <h2 className="mb-2 text-2xl font-semibold text-gray-900">هنوز مقاله‌ای منتشر نشده است</h2>
              <p className="text-gray-600">به زودی مقاله‌های جدید و مفیدی در این بخش منتشر می‌شود.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/articles/${article.slug}`}
                  className="group overflow-hidden rounded-lg bg-white shadow-md transition-all duration-300 hover:shadow-xl"
                >
                  <div className="p-6">
                    <h2 className="mb-4 line-clamp-2 text-xl font-semibold text-gray-900 transition-colors group-hover:text-blue-600">
                      {article.title}
                    </h2>

                    <div
                      className="mb-4 line-clamp-4 text-sm leading-relaxed text-gray-600"
                      dangerouslySetInnerHTML={{
                        __html:
                          article.description.length > 200
                            ? `${article.description.substring(0, 200)}...`
                            : article.description,
                      }}
                    />

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {new Date(article.createdAt).toLocaleDateString("fa-IR")}
                      </span>

                      <div className="flex items-center text-sm font-medium text-blue-600 transition-colors group-hover:text-blue-700">
                        <span>ادامه مطلب</span>
                        <div className="mr-1 rotate-180">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-16 text-center">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
            >
              <div className="ml-2 rotate-180">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
