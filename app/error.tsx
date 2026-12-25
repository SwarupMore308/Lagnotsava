"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-blush p-6 text-center">
      <div>
        <h1 className="font-display text-4xl text-maroon">This page didn&apos;t load</h1>
        <p className="mt-3">It&apos;s usually temporary.</p>
        <button className="btn btn-main mt-6" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
