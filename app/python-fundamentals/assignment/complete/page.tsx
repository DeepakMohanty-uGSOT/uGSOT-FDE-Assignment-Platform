import type { Metadata } from "next";
import { Completion } from "@/components/Completion";
import { Footer } from "@/components/Footer";
import { tasks } from "@/content/assignment";

export const metadata: Metadata = { title: "Assignment complete" };

export default function CompletePage() {
  return (
    <>
      <main className="space-y-4 px-4 pb-6">
        <Completion tasks={tasks.map(({ id, title, marks }) => ({ id, title, marks }))} />
      </main>
      <Footer />
    </>
  );
}
