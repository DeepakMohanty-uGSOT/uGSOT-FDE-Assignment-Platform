import Image from "next/image";
import logo from "@/public/brand/logo-light.webp";

const links = [
  { label: "AI Forward Deployed Engineer Program", href: "https://sot.upgrad.com/courses/fde/" },
  { label: "YouTube", href: "https://www.youtube.com/@upGradSchoolofTechnology" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/upgrad-school-of-technology/posts/" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-night-line bg-night px-(--side) text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 pt-10 pb-8">
        <Image src={logo} alt="upGrad School of Technology" sizes="140px" className="-ml-[3px] h-9 w-auto" />
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[0.9375rem]">
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/80 transition-colors hover:text-white focus-visible:outline-white"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-white/10 pt-5 pb-8 text-[0.8125rem] leading-relaxed text-white/60">
        <span className="text-white/80">Disclaimer:</span> upGrad School of Technology is not a college/university. The
        badges and certificates on this site recognise practice work. They are not verified, and they do not constitute
        a degree, diploma or other academic qualification.
      </p>
    </footer>
  );
}
