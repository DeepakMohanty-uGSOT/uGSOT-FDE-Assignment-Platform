import Image from "next/image";
import logoOnDark from "@/public/brand/logo-light.webp";
import logo from "@/public/brand/logo.webp";

const VERSIONS = [
  { src: logo, shown: "dark:hidden" },
  { src: logoOnDark, shown: "hidden dark:block" },
];

/** The official logo, in the version that suits the light or the dark theme. */
export const Logo = () =>
  VERSIONS.map(({ src, shown }) => (
    <Image
      key={shown}
      src={src}
      alt="upGrad School of Technology"
      sizes="120px"
      loading="eager"
      className={`h-9 w-auto ${shown}`}
    />
  ));
