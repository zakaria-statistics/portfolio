"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main>
      <section className="max-w-5xl mx-auto px-4 py-24 space-y-5">
        <h1 className="text-3xl font-bold text-green">The page didn’t load.</h1>
        <p>Reload it. If it happens again, come back in a few minutes.</p>
        <p><button className="inline-block rounded bg-green px-5 py-2.5 font-bold text-bg" type="button" onClick={reset}>Reload the page</button></p>
      </section>
    </main>
  );
}
