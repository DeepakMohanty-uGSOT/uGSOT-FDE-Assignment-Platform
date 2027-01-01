import { ArrowRight, SearchX } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Notice } from "@/components/Notice";
import { PRIMARY } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="px-4 pb-6">
        <Notice
          icon={SearchX}
          eyebrow="FDE Assignments"
          title="This page does not exist"
          text="The address may be mistyped. Your saved work is not affected."
        >
          <Link href="/" className={PRIMARY}>
            Go to the home page
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </Notice>
      </main>
      <Footer />
    </>
  );
}
