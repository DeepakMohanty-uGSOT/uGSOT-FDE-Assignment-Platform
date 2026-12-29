import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="hero-lines flex-1 px-5 py-24 text-center">
        <h1 className="title-page">
          This page <span className="text-accent">does not exist</span>
        </h1>
        <p className="mt-4 text-lg text-body">The address may be mistyped. Your saved work is not affected.</p>
        <Link href="/" className="group btn btn-primary btn-large mt-8">
          Go to the home page
          <Arrow />
        </Link>
      </main>
      <Footer />
    </>
  );
}
