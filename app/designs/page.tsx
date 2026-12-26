import { Gallery } from "@/components/landing/Gallery";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { TAGS, TEMPLATE_LIST } from "@/lib/templates";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Wedding invitation designs", description: `Browse ${TEMPLATE_LIST.length} Indian wedding invitation designs by style or tradition, and see them with your own names.` };

export default async function Page({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const wanted = (await searchParams).for;
  const start = TAGS.find((t) => t.id === wanted)?.id ?? "all";
  return (
    <>
      <Header />
      <main className="wrap pt-12 pb-24 sm:pt-16">
        <h1 className="title">Find the design that feels like you two</h1>
        <p className="lead mt-4">Tap any design to open it as your guests would. Every one comes as a website, cards in four sizes and a video.</p>
        <Gallery start={start} />
      </main>
      <Footer />
    </>
  );
}
