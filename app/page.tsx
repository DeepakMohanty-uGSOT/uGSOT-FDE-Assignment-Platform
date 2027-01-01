import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Label } from "@/components/Label";
import { ModuleCard } from "@/components/ModuleCard";
import { modules } from "@/content/modules";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <section className="hero-lines grid items-end gap-x-4 gap-y-6 px-(--side) pt-12 pb-12 lg:pt-14 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <div className="motion-safe:animate-rise">
              <Label>AI Forward Deployed Engineer Program</Label>
            </div>
            <h1 className="title-hero mt-5 motion-safe:animate-rise motion-safe:[animation-delay:100ms] xl:text-[4.75rem]">
              Learn to build <span className="block text-accent">what customers need.</span>
            </h1>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-[#3f3f46] motion-safe:animate-rise motion-safe:[animation-delay:200ms] lg:text-xl lg:leading-8 xl:border-l xl:border-line xl:py-1.5 xl:pl-6">
            Practical assignments for Forward Deployed Engineers. Choose a module, open an assignment and write the code
            in your browser.
          </p>
        </section>

        <section className="bg-night px-(--side) pt-10 pb-20 text-white">
          <h2 className="sr-only">Modules</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
