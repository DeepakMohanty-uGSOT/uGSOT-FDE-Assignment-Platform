import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequirementPanel } from "@/components/RequirementPanel";
import { Workspace } from "@/components/Workspace";
import { findTaskBySlug, tasks } from "@/content/assignment";

type Props = { params: Promise<{ task: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => tasks.map(({ slug }) => ({ task: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const task = findTaskBySlug((await params).task);
  return { title: task && `Task ${task.id}: ${task.shortTitle}` };
}

export default async function WorkspacePage({ params }: Props) {
  const task = findTaskBySlug((await params).task);
  if (!task) notFound();
  const { id, title, mode, files, buildsOn, groups } = task;
  return (
    <Workspace
      key={id}
      task={{ id, title, mode, files, buildsOn, groups }}
      navigation={tasks.map((item) => ({ id: item.id, shortTitle: item.shortTitle }))}
    >
      <RequirementPanel task={task} />
    </Workspace>
  );
}
