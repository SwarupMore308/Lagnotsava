import { HomeLink } from "@/components/brand/Logo";

/** The slim header on working pages: making an invitation, and sharing it. */
export function Bar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="bg-maroon text-ivory [&_:focus-visible]:outline-ivory">
      <div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-x-4 py-2"><HomeLink className="h-11 sm:h-12" />{children}</div>
    </header>
  );
}

/** A quiet full-page message, used when something is missing or broken. */
export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Bar />
      <main className="grid min-h-[70svh] place-items-center p-6 text-center"><div className="max-w-md"><h1 className="title">{title}</h1>{children}</div></main>
    </>
  );
}
