"use client";

import { Notice } from "@/components/site/Bar";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <Notice title="This page didn&apos;t load"><p className="mt-4">It&apos;s usually temporary.</p><button type="button" className="btn btn-main mt-7" onClick={reset}>Try again</button></Notice>;
}
