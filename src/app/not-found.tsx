import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="max-w-5xl mx-auto px-4 py-24 space-y-5">
        <h1 className="text-3xl font-bold text-green">This page doesn’t exist.</h1>
        <p>The link may be old, or the address has a typo.</p>
        <p><Link className="inline-block rounded bg-green px-5 py-2.5 font-bold text-bg" href="/">Go to the home page</Link></p>
      </section>
    </main>
  );
}
