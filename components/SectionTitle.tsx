import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  children: React.ReactNode;
  as?: "h2" | "h3" | "h4";
}

/** The title of a part inside a card. */
export const SectionTitle = ({ icon: Icon, children, as: Heading = "h2" }: Props) => (
  <Heading className="flex items-center gap-2 text-[14px] font-extrabold text-text">
    <Icon aria-hidden className="h-[18px] w-[18px] shrink-0 text-brand" />
    {children}
  </Heading>
);
