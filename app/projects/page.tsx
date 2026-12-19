import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { ProjectConstellation } from "@/components/projects/project-constellation";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects by Madaly Gregory — software engineering, computational physics, and electrical engineering work.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <div className="container-page py-16 sm:py-20">
      {/* Hidden for now — restore by removing `hidden`. */}
      <div className="hidden">
        <PageIntro
          eyebrow="Selected Work"
          title="Projects"
          // description="Three disciplines documented in detail. Pick a category to see the full build log: tech/engineering stack, scope, and papers or repositories for each."
        />
      </div>
      <h1 className="sr-only">Projects</h1>

      <ProjectConstellation />
    </div>
  );
}
