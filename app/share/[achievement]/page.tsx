import { ArrowRight, Award } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { CARD, PRIMARY } from "@/components/ui";
import { assignment } from "@/content/assignment";
import { findAchievement, pictureKind } from "@/content/achievements";
import { MODULE_PATH } from "@/lib/paths";
import { formatDay, IMAGE_SIZE, imagePath, readShareDetails, sharePath } from "@/lib/share";

interface Props {
  params: Promise<{ achievement: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function load({ params, searchParams }: Props) {
  const achievement = findAchievement((await params).achievement);
  if (!achievement) notFound();
  return { achievement, details: readShareDetails(await searchParams) };
}

/** These tags are what LinkedIn and other sites read to build their preview. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { achievement, details } = await load(props);
  const request = await headers();
  const host = request.get("x-forwarded-host") ?? request.get("host");
  const protocol = request.get("x-forwarded-proto") ?? "http";
  const origin = `${protocol}://${host}`;
  const title = `${details.name} earned the ${achievement.badge} badge`;
  const image = { url: origin + imagePath(achievement.id, details), ...IMAGE_SIZE, type: "image/png", alt: title };
  return {
    title,
    description: achievement.detail,
    // The page carries a student's name, so keep it out of search results. The
    // rule names the search engines, because a general one may stop previews.
    robots: { googleBot: { index: false } },
    other: { bingbot: "noindex" },
    openGraph: {
      type: "article",
      siteName: "upGrad School of Technology",
      title,
      description: achievement.detail,
      url: origin + sharePath(achievement.id, details),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description: achievement.detail, images: [image] },
  };
}

export default async function SharePage(props: Props) {
  const { achievement, details } = await load(props);
  const kind = pictureKind(achievement);
  return (
    <>
      <Header />
      <main className="space-y-4 px-4 pb-6">
        <Intro dark eyebrow={achievement.title} title={`${details.name} earned the ${achievement.badge} badge`}>
          {details.day ? `Earned on ${formatDay(details.day)}` : "Earned"} in {assignment.topic} at upGrad School of
          Technology.
        </Intro>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 2xl:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
          <img
            src={imagePath(achievement.id, details)}
            {...IMAGE_SIZE}
            alt={`${kind === "badge" ? "Badge" : "Certificate"} of ${details.name}`}
            className="h-auto w-full self-start rounded-2xl border border-border bg-surface-sunken shadow-card"
          />
          <section
            className={`${CARD} flex flex-col items-center justify-center px-6 py-8 text-center shadow-card`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
              <Award aria-hidden className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-[20px] font-extrabold">What it stands for</h2>
            <p className="mt-2 max-w-[46ch] text-[13.5px] leading-relaxed text-text-muted">{achievement.detail}</p>
            <Link href={MODULE_PATH} className={`${PRIMARY} mt-5`}>
              Try this assignment
              <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <p className="mt-5 max-w-[46ch] text-[12px] leading-relaxed text-text-subtle">
              Free practice in your browser. The name and date come from the link, so this {kind} is not verified.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
