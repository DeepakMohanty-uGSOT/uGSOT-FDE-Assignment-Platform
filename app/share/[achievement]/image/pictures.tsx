import type { Achievement } from "@/content/achievements";
import { formatDay, IMAGE_SIZE, type ShareDetails } from "@/lib/share";

/*
 * These pictures are drawn on the server, which knows only a part of CSS: every
 * box with more than one child needs display: flex, and svg can hold shapes but no text.
 */

const INK = "#050505";
const BODY = "#444444";
const RED = "#e6161f";
const DEEP_RED = "#a80f16";
const CHARCOAL = "#29292a";

export interface PictureProps {
  achievement: Achievement;
  details: ShareDetails;
  /** The official logo and the badge, as data addresses. */
  logo: string;
  badge: string;
}

const Logo = ({ src, style }: { src: string; style?: React.CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element -- this is drawn on the server
  <img src={src} width={250} height={80} alt="" style={style} />
);

/** The coloured bands and the disclaimer of the upGrad School of Technology certificate. */
function Frame({ recognises, children }: { recognises: string; children: React.ReactNode }) {
  const lines = Array.from({ length: 54 }, (_, index) => `M${index * 22 + 17} 0V627`).join("");
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#ffffff",
        color: INK,
        fontFamily: "Inter",
      }}
    >
      <svg {...IMAGE_SIZE} viewBox="0 0 1200 627" style={{ position: "absolute", top: 0, left: 0 }}>
        <path d={lines} stroke={INK} strokeOpacity="0.035" strokeWidth="1" />
        <path d="M0 0H586L542 27H0Z" fill="#d2d2d2" />
        <path d="M0 22H539L575 0" fill="none" stroke={RED} strokeWidth="1.5" />
        <path d="M594 0H849L788 38H532Z" fill={RED} />
        <path d="M594 0H779L703 38H650Z" fill={DEEP_RED} />
        <path d="M849 0H1118L1060 38H788Z" fill={CHARCOAL} />
        <path d="M1118 0H1200V62Z" fill={RED} />
        <path d="M0 567H1200V627H0Z" fill="#eeeeee" />
        <path d="M0 551H1200V567H0Z" fill={CHARCOAL} />
        <path d="M523 551H684L704 567H501Z" fill={RED} />
        <path d="M684 551H890L910 567H704Z" fill={DEEP_RED} />
      </svg>
      {children}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: 1200,
          height: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 15,
          lineHeight: 1.45,
          color: "#4a4a4a",
        }}
      >
        <div>Disclaimer: upGrad School of Technology is not a college/university.</div>
        <div>{`${recognises} and does not constitute a degree, diploma, or other academic qualification.`}</div>
      </div>
    </div>
  );
}

/** For one task: the student's name and the badge. */
export function BadgePicture({ achievement, details, logo, badge }: PictureProps) {
  const { name, day } = details;
  const nameSize = Math.min(84, Math.max(50, Math.floor(1070 / [...name].length)));
  return (
    <Frame recognises="This badge recognises a completed practice task">
      <div
        style={{
          position: "absolute",
          top: 62,
          left: 64,
          width: 690,
          height: 462,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <Logo src={logo} style={{ marginLeft: -10 }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Sora", fontSize: nameSize, lineHeight: 1.08, letterSpacing: "-0.04em", wordBreak: "break-word" }}>
            {name}
          </div>
          <div style={{ marginTop: 16, display: "flex", fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>
            earned the
            <span style={{ margin: "0 10px", color: RED }}>{achievement.badge}</span>
            badge
          </div>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.4, color: BODY, textWrap: "balance" }}>
            {achievement.detail}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 23, fontWeight: 600 }}>
          <span style={{ marginRight: 10, color: RED }}>/</span>
          {[achievement.title, day && formatDay(day)].filter(Boolean).join(", ")}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn on the server */}
      <img src={badge} width={390} height={390} alt="" style={{ position: "absolute", top: 102, left: 770 }} />
    </Frame>
  );
}

const Fact = ({ value, label }: { value: string; label: string }) => (
  <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ fontSize: 22, fontWeight: 600 }}>{value}</div>
    <div style={{ marginTop: 8, width: 230, height: 1, backgroundColor: "#9b9b9b" }} />
    <div style={{ marginTop: 8, fontSize: 16, color: BODY }}>{label}</div>
  </div>
);

/** For the whole assignment: a certificate, with the special badge as its seal. */
export function Certificate({ details, logo, badge }: Omit<PictureProps, "achievement">) {
  const { name, day } = details;
  const nameSize = Math.min(54, Math.floor(1700 / [...name].length));
  return (
    <Frame recognises="This certificate recognises the completion of a practice assignment">
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 0,
          width: 1200,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Logo src={logo} />
        <div style={{ marginTop: 2, fontFamily: "Garamond", fontSize: 66, lineHeight: 1, letterSpacing: 5 }}>CERTIFICATE</div>
        <div style={{ marginTop: 10, display: "flex", alignItems: "center" }}>
          <div style={{ width: 120, height: 1, backgroundColor: "#6b6b6b" }} />
          <div style={{ margin: "0 22px", fontFamily: "Garamond", fontSize: 20, lineHeight: 1, letterSpacing: 1.5 }}>
            OF COMPLETION
          </div>
          <div style={{ width: 120, height: 1, backgroundColor: "#6b6b6b" }} />
        </div>
        <div style={{ marginTop: 18, fontSize: 19, color: BODY }}>This is to certify that</div>
        <div
          style={{
            marginTop: 6,
            height: 62,
            display: "flex",
            alignItems: "center",
            fontFamily: "Sora",
            fontSize: nameSize,
            letterSpacing: "-0.03em",
            color: RED,
          }}
        >
          {name}
        </div>
        <div style={{ marginTop: 8, width: 660, height: 1, backgroundColor: "#9b9b9b" }} />
        <div style={{ marginTop: 14, fontSize: 21, color: BODY }}>
          has successfully completed all four tasks of TaskFlow, the Python Fundamentals assignment.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 392,
          left: 150,
          width: 900,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Fact value={day ? formatDay(day) : "TaskFlow"} label={day ? "Date" : "Assignment"} />
        {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn on the server */}
        <img src={badge} width={150} height={150} alt="" />
        <Fact value="100 / 100" label="Final score" />
      </div>
    </Frame>
  );
}
