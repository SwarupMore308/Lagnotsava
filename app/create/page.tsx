import { Wizard } from "@/components/wizard/Wizard";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create your invitation" };
export default function Page() {
  return <Wizard />;
}
