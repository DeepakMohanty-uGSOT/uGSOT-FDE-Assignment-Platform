import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { achievements, findAchievement } from "@/content/achievements";
import { IMAGE_SIZE, readShareDetails } from "@/lib/share";
import { BadgePicture, Certificate } from "./pictures";

const asset = (file: string) => readFile(path.join(process.cwd(), "assets/share", file));
const files = Promise.all([
  asset("sora-600.ttf"),
  asset("inter-400.ttf"),
  asset("inter-600.ttf"),
  asset("eb-garamond-600.ttf"),
  asset("logo.png"),
]);
const badges = Promise.all(
  achievements.map(({ id }) => readFile(path.join(process.cwd(), "public/badges", `${id}.svg`), "base64")),
);

/** The landscape picture for posts, link previews, the pop-up and the download. */
export async function GET(request: Request, { params }: { params: Promise<{ achievement: string }> }) {
  const achievement = findAchievement((await params).achievement);
  if (!achievement) return new Response("Not found", { status: 404 });
  const [sora, inter, interBold, garamond, logo] = await files;
  const Picture = achievement.task ? BadgePicture : Certificate;

  return new ImageResponse(
    <Picture
      achievement={achievement}
      details={readShareDetails(Object.fromEntries(new URL(request.url).searchParams))}
      logo={`data:image/png;base64,${logo.toString("base64")}`}
      badge={`data:image/svg+xml;base64,${(await badges)[achievements.indexOf(achievement)]}`}
    />,
    {
      ...IMAGE_SIZE,
      fonts: [
        { name: "Sora", data: sora, weight: 600 },
        { name: "Inter", data: inter, weight: 400 },
        { name: "Inter", data: interBold, weight: 600 },
        { name: "Garamond", data: garamond, weight: 600 },
      ],
    },
  );
}
