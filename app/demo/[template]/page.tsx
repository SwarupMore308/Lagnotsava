import { Invitation } from "@/components/invitation/Invitation";
import { sampleInvitation } from "@/lib/sample";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/schema";
import { TEMPLATES } from "@/lib/templates";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic"; // sample dates move with today

type Props = { params: Promise<{ template: string }> };
const known = (t: string): t is TemplateId => (TEMPLATE_IDS as readonly string[]).includes(t);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { template } = await params;
  return { title: known(template) ? `${TEMPLATES[template].name} sample` : "Not found" };
}

export default async function Page({ params }: Props) {
  const { template } = await params;
  if (!known(template)) notFound();
  return <Invitation data={sampleInvitation(template)} />;
}
