"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="hero-lines flex-1 px-5 py-24 text-center">
      <h1 className="title-page">
        This page <span className="text-accent">stopped working</span>
      </h1>
      <p className="mt-4 text-lg text-body">
        Your saved code and progress are still in this browser. Try loading the page again.
      </p>
      <button type="button" className="btn btn-primary btn-large mt-8" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
