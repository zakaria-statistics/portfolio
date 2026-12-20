import Link from "next/link";
import TerminalWindow from "@/components/TerminalWindow";
import { formatDate, posts } from "@/data/posts";
import { site } from "@/data/site";

export default function Home() {
  return (
    <main className="max-w-5xl mx-auto px-4 pt-12 sm:pt-20 pb-16">
      <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-green text-balance">Infrastructure, one problem at a time</h1>
      <p className="mt-6 max-w-[62ch] sm:text-lg text-text-dim">{site.description}</p>
      <div className="mt-12">
        <TerminalWindow title="infra-ia: articles" command="ls --newest-first" typed>
          {posts.length === 0 && <p>No articles yet. Meanwhile, you can read <a className="text-cyan underline underline-offset-4 hover:text-green" href={`${site.portfolio}/#work`}>about my work</a>.</p>}
          {posts.length > 0 && <ul className="divide-y divide-border border-y border-border">
            {posts.map((p) => (
              <li key={p.slug} className="py-9">
                <h2 className="text-xl sm:text-2xl font-bold text-balance">
                  <Link href={`/${p.slug}`} className="text-cyan underline decoration-border underline-offset-4 hover:text-green hover:decoration-green transition-colors">{p.title}</Link>
                </h2>
                <p className="mt-2 text-sm text-text-dim"><time dateTime={p.date}>{formatDate(p.date)}</time></p>
                <p className="mt-3 max-w-[72ch]">{p.summary}</p>
                {p.diagram && <pre tabIndex={0} aria-label={`Diagram: ${p.title}`} className="mt-5 overflow-x-auto rounded-lg border border-border bg-bg p-5 text-xs sm:text-sm leading-normal text-text-dim">{p.diagram}</pre>}
              </li>
            ))}
          </ul>}
        </TerminalWindow>
      </div>
      <p className="mt-10 text-text-dim">Written by <a className="text-cyan underline underline-offset-4 hover:text-green" href={site.portfolio}>{site.author}</a>, Cloud and DevSecOps Engineer.</p>
    </main>
  );
}
