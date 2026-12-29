import type { Metadata } from "next";
import { Completion } from "@/components/Completion";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Assignment complete" };

export default function CompletePage() {
  return (
    <>
      <main className="flex flex-1 flex-col">
        <Completion />
      </main>
      <Footer />
    </>
  );
}
