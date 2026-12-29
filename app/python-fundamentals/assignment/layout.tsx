import { Header } from "@/components/Header";
import { RequireName } from "@/components/RequireName";
import { assignment } from "@/content/assignment";
import { ASSIGNMENT_PATH, MODULE_PATH } from "@/lib/paths";

export default function AssignmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header
        trail={[
          { label: assignment.topic, href: MODULE_PATH },
          { label: assignment.title, href: ASSIGNMENT_PATH },
        ]}
      />
      <RequireName>{children}</RequireName>
    </>
  );
}
