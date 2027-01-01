const links = [
  { label: "AI Forward Deployed Engineer Program", href: "https://sot.upgrad.com/courses/fde/" },
  { label: "YouTube", href: "https://www.youtube.com/@upGradSchoolofTechnology" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/upgrad-school-of-technology/posts/" },
];

export function Footer() {
  return (
    <footer className="mt-auto flex flex-col items-center gap-2 px-4 py-4 text-[11px] text-text-muted">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {links.map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline underline-offset-2 transition-colors hover:text-text"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl text-center leading-relaxed">
        Disclaimer: upGrad School of Technology is not a college/university. The badges and certificates on this site
        recognise practice work. They are not verified, and they do not constitute a degree, diploma or other academic
        qualification.
      </p>
    </footer>
  );
}
