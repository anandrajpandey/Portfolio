import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { projects } from "@/lib/data/projects";
import { getPortfolioContent } from "@/lib/cms/storage";
import { buildProjectJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/json-ld";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { AmbientAtmosphere } from "@/components/motion/ambient-atmosphere";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const project = content.projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
    keywords: [...project.stack, project.category, content.profile.name],
    alternates: {
      canonical: `/projects/${project.slug}`,
      types: {
        "text/plain": [
          { url: "/llms.txt", title: "LLMs.txt — AI-Readable Portfolio Index" },
          {
            url: "/llms-full.txt",
            title: "LLMs-Full.txt — Complete Portfolio Dossier",
          },
        ],
      },
    },
    openGraph: {
      title: `${project.title} — ${project.subtitle}`,
      description: project.summary,
      type: "article",
      url: `/projects/${project.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Case Study`,
      description: project.summary,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const project = content.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const structuredData = buildProjectJsonLd(project, content);

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-studio-paper">
      <JsonLd data={structuredData} />
      <AmbientAtmosphere />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/85 backdrop-blur-md">
        <div className="studio-container flex h-16 items-center justify-between">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-studio-muted transition-colors hover:text-studio-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Work
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F1EC]/75">
            {project.issueNumber} // CASE STUDY
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="studio-container relative z-10 py-16 sm:py-24"
      >
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-studio-accent">
              {project.issueNumber}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">
              {project.category}
            </span>
            {project.highlightBadge ? (
              <span className="rounded-full border border-studio-accent/40 bg-studio-accent/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-amber">
                {project.highlightBadge}
              </span>
            ) : null}
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-studio-paper sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-3 font-serif text-2xl italic text-[#F2F1EC]/70">
            {project.subtitle}
          </p>
          <p className="mt-6 text-base leading-relaxed text-[#F2F1EC]/80 sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-studio-paper px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white"
            >
              <Github className="h-4 w-4" />
              GitHub Repository
            </a>
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-studio-accent/60 bg-studio-accent/15 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-studio-amber transition-colors hover:bg-studio-accent hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
                Live Deployment
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-[#111115]/80 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.18em] text-studio-muted">
            <span>SYSTEM ARCHITECTURE</span>
            <span className="text-studio-accent">{project.title}</span>
          </div>
          <ArchitectureDiagram
            nodes={project.architectureNodes}
            edges={project.architectureEdges}
            title={project.title}
          />
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <section className="border-t border-white/10 pt-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                01 / Problem
              </h2>
              <p className="mt-3 text-base leading-8 text-[#F2F1EC]/80">
                {project.problem}
              </p>
            </section>

            <section className="border-t border-white/10 pt-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                02 / Technical Approach
              </h2>
              <p className="mt-3 text-base leading-8 text-[#F2F1EC]/80">
                {project.approach}
              </p>
            </section>

            <section className="border-t border-white/10 pt-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                03 / Architecture Notes
              </h2>
              <p className="mt-3 text-base leading-8 text-[#F2F1EC]/80">
                {project.architectureSummary}
              </p>
            </section>

            <section className="border-t border-white/10 pt-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                04 / Engineering Challenges
              </h2>
              <ul className="mt-4 space-y-3">
                {project.challenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="flex gap-3 text-base leading-8 text-[#F2F1EC]/80"
                  >
                    <span className="mt-3 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-studio-accent" />
                    <span>{challenge}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="border-t border-white/10 pt-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                05 / Outcome
              </h2>
              <p className="mt-3 rounded-2xl border border-studio-accent/30 bg-studio-accent/[0.07] p-6 text-base leading-8 text-studio-paper">
                {project.outcome}
              </p>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="obsidian-glass sticky top-24 rounded-3xl p-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-studio-accent">
                06 / Technology Stack
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-[#0E0E12] px-3.5 py-1.5 font-mono text-xs text-studio-paper"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
