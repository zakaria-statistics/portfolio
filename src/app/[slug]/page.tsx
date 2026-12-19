import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TerminalWindow from "@/components/TerminalWindow";
import { site } from "@/data/site";
import { formatDate, posts } from "@/data/posts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  const url = `/${slug}`;
  return {
    title: `${post.title}, ${site.name}`,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.summary, url, type: "article", publishedTime: post.date },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <>
      <main className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12 pb-16">
        <TerminalWindow title={`infra-ia: ${slug}.md`} command={`cat ${slug}.md`}>
          <article>
            <h1 className="text-3xl sm:text-4xl font-bold text-green max-w-[26ch] text-balance">{post.title}</h1>
            <p className="mt-4 text-sm text-text-dim"><a href={site.portfolio} className="text-cyan hover:text-green">{site.author}</a>, <time dateTime={post.date}>{formatDate(post.date)}</time></p>
            <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          </article>
          <p className="mt-12"><Link href="/" className="text-cyan underline underline-offset-4 hover:text-green">All articles</Link></p>
        </TerminalWindow>
      </main>
    </>
  );
}
