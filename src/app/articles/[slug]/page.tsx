import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: {
      slug,
      isActive: true,
    },
  });

  if (!article) {
    return {
      title: "مقاله یافت نشد",
    };
  }

  const plainDescription = article.description.replace(/<[^>]*>/g, "").substring(0, 160);

  return {
    title: article.title,
    description: plainDescription,
    openGraph: {
      title: article.title,
      description: plainDescription,
      type: "article",
      locale: "fa_IR",
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: {
      slug,
      isActive: true,
    },
  });

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 rounded-lg bg-white p-8 shadow-md">
            <h1 className="mb-6 text-4xl font-bold leading-tight text-gray-900">{article.title}</h1>

            <div className="mb-6 flex items-center text-sm text-gray-600">
              <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>
                {new Date(article.createdAt).toLocaleDateString("fa-IR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-white p-8 shadow-md">
            <div
              className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:leading-relaxed prose-p:text-gray-700 prose-a:text-blue-600 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700"
              dangerouslySetInnerHTML={{ __html: article.description }}
            />
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/articles"
              className="inline-flex items-center rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
            >
              <div className="ml-2 rotate-180">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              بازگشت به لیست مقالات
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
