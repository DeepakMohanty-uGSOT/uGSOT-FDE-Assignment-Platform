import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { ModuleCard } from "@/components/ModuleCard";
import { ProgressRow } from "@/components/ProgressRow";
import { PRIMARY } from "@/components/ui";
import { assignment } from "@/content/assignment";
import { modules } from "@/content/modules";
import { MODULE_PATH } from "@/lib/paths";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="space-y-4 px-4 pb-6">
        <Intro
          eyebrow="FDE Assignments"
          title="Learn to build what customers need"
          footer={
            <ProgressRow>
              <Link href={MODULE_PATH} className={`${PRIMARY} hover:-translate-y-0.5`}>
                Open {assignment.topic}
                <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </ProgressRow>
          }
        >
          Practical assignments for Forward Deployed Engineers. Choose a module, open an assignment and write the code
          in your browser.
        </Intro>

        <section>
          <h2 className="sr-only">Modules</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
              <ModuleCard key={module.title} module={module} />
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
