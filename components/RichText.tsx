import { CODE_INLINE } from "./ui";

/**
 * Shows Python names and values inside sentences as code: 'Pending', None,
 * task_id, get_details(), tasks.json, and names introduced as "title: ...". Content stays plain text.
 */
const CODE =
  /((?:^|(?<=\. ))[a-z_]+(?=: )|(?<!\w)'[A-Za-z]*'|\b[A-Za-z_.]+\(\)|\b\w+\.(?:py|json|csv)\b|\b[a-z]+(?:_[a-z]+)+\b|\b(?:ValueError|OSError|None|True|False)\b)/g;

export function RichText({ children }: { children: string }) {
  return children.split(CODE).map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className={CODE_INLINE}>
        {part}
      </code>
    ) : (
      part
    ),
  );
}
