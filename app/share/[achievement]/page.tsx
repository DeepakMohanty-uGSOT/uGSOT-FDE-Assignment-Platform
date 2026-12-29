import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Label } from "@/components/Label";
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
      <main>
        <section className="hero-lines px-(--side) pt-12 pb-8 lg:pt-14">
          <Label>{achievement.title}</Label>
          <h1 className="title-hero mt-5 max-w-4xl">
            {details.name} earned the <span className="text-accent">{achievement.badge}</span> badge
          </h1>
        </section>

        <section className="grid gap-x-14 gap-y-8 px-(--side) pb-20 lg:grid-cols-[2fr_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
          <img
            src={imagePath(achievement.id, details)}
            {...IMAGE_SIZE}
            alt={`${kind === "badge" ? "Badge" : "Certificate"} of ${details.name}`}
            className="h-auto w-full self-start shadow-[0_0_0_1px_rgb(5_5_5/0.08),0_24px_48px_-28px_rgb(5_5_5/0.5)]"
          />
          <div>
            <h2 className="title-section">
              What it <span className="text-accent">stands for</span>
            </h2>
            <p className="mt-3 text-lg text-body">{achievement.detail}</p>
            {details.day && <p className="mt-3 text-body">Earned on {formatDay(details.day)}.</p>}
            <Link href={MODULE_PATH} className="group btn btn-primary btn-large mt-7">
              Try this assignment
              <Arrow />
            </Link>
            <p className="mt-6 text-sm text-muted">
              Free practice in your browser. The name and date come from the link, so this {kind} is not verified.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
