import type { PortfolioContent } from "@/lib/cms/types";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo/site-url";

/**
 * Generates a standards-compliant `/llms.txt` index (https://llmstxt.org/)
 * dynamically from live portfolio CMS content.
 */
export function buildLlmsTxt(
  content: PortfolioContent,
  siteUrl = getSiteUrl(),
): string {
  const { profile, capabilities, projects, journeyEntries, workshopCategories } =
    content;

  const resumeUrl = toAbsoluteUrl(profile.resume, siteUrl);
  const currentRole = journeyEntries.find(
    (entry) => entry.category === "EXPERIENCE",
  );

  const lines: string[] = [
    `# ${profile.name} — ${profile.role}`,
    "",
    `> ${profile.headlineSupport} Based in ${profile.location}. ${profile.certificationShort}. ${
      currentRole
        ? `Currently ${currentRole.title} at ${currentRole.organization} (${currentRole.period}). `
        : ""
    }Status: ${profile.availability}.`,
    "",
    `This site is the official engineering portfolio of ${profile.name}, showcasing AWS cloud architecture, distributed backend APIs, DevOps/IaC automation, AI CI/CD orchestration, and application security case studies. For the complete single-file technical dossier including full project architecture notes, challenges, and outcomes, read [llms-full.txt](${siteUrl}/llms-full.txt).`,
    "",
    "## Core Links",
    "",
    `- [Portfolio Home](${siteUrl}/): Interactive overview of engineering work, capabilities, technical stack, experience, and contact details.`,
    `- [Complete AI Dossier (llms-full.txt)](${siteUrl}/llms-full.txt): Full unabridged Markdown documentation of all projects, architectures, experience, skills, and credentials.`,
    `- [Resume (PDF)](${resumeUrl}): Downloadable resume for ${profile.name}.`,
    `- [GitHub](${profile.github}): Open-source repositories and engineering codebases.`,
    `- [LinkedIn](${profile.linkedin}): Professional profile and network.`,
    `- Email: ${profile.email}`,
    "",
    "## Selected Projects & Case Studies",
    "",
    ...projects.map((project) => {
      const caseUrl = `${siteUrl}/projects/${project.slug}`;
      const extraLinks = [
        `GitHub: ${project.github}`,
        project.live ? `Live: ${project.live}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `- [${project.title}](${caseUrl}): ${project.summary} (Category: ${project.category}; Stack: ${project.stack.join(", ")}; ${extraLinks})`;
    }),
    "",
    "## Capabilities",
    "",
    ...capabilities.map(
      (cap) =>
        `- **${cap.title}** (${cap.tagline}): ${cap.description} Key stack: ${cap.stack.join(", ")}.`,
    ),
    "",
    "## Technical Stack",
    "",
    ...workshopCategories.map(
      (cat) =>
        `- **${cat.name}** (${cat.annotation}): ${cat.items.map((item) => item.name).join(", ")}.`,
    ),
    "",
    "## Experience, Credentials & Education",
    "",
    ...journeyEntries.map((entry) => {
      const locationPart = entry.location ? ` — ${entry.location}` : "";
      const verifyPart = entry.verificationUrl
        ? ` ([Verify](${entry.verificationUrl}))`
        : "";
      return `- **${entry.title}** — ${entry.organization}${locationPart} (${entry.category}, ${entry.period}): ${entry.summary}${verifyPart}`;
    }),
    "",
    "## Optional",
    "",
    `- [XML Sitemap](${siteUrl}/sitemap.xml): Machine-readable index of all portfolio routes.`,
    `- [Robots Policy](${siteUrl}/robots.txt): Crawler access rules.`,
    "",
  ];

  return lines.join("\n");
}

/**
 * Generates `/llms-full.txt` — a comprehensive, self-contained Markdown knowledge
 * base for AI search engines, coding assistants, and recruitment agents.
 */
export function buildLlmsFullTxt(
  content: PortfolioContent,
  siteUrl = getSiteUrl(),
): string {
  const { profile, capabilities, projects, journeyEntries, workshopCategories } =
    content;

  const resumeUrl = toAbsoluteUrl(profile.resume, siteUrl);

  const lines: string[] = [
    `# ${profile.name} — Complete Engineering Portfolio Dossier`,
    "",
    `> ${profile.role} | ${profile.location} | ${profile.certificationShort} | ${profile.availability}`,
    "",
    "## Profile & Contact",
    "",
    `- **Full Name:** ${profile.name}`,
    `- **Role:** ${profile.role}`,
    `- **Location:** ${profile.location}`,
    `- **Primary Credential:** ${profile.certificationShort}`,
    `- **Availability:** ${profile.availability}`,
    `- **Summary:** ${profile.headlineSupport}`,
    `- **Website:** ${siteUrl}`,
    `- **Email:** ${profile.email}`,
    `- **Phone:** ${profile.phone}`,
    `- **GitHub:** ${profile.github}`,
    `- **LinkedIn:** ${profile.linkedin}`,
    `- **Resume PDF:** ${resumeUrl}`,
    `- **Last Updated:** ${content.meta.updatedAt}`,
    "",
    "---",
    "",
    "## Engineering Capabilities",
    "",
  ];

  for (const cap of capabilities) {
    lines.push(`### ${cap.index}. ${cap.title} — ${cap.tagline}`);
    lines.push("");
    lines.push(cap.description);
    lines.push("");
    lines.push("**Key Deliverables:**");
    for (const item of cap.deliverables) {
      lines.push(`- ${item}`);
    }
    lines.push("");
    lines.push(`**Technologies:** ${cap.stack.join(", ")}`);
    lines.push("");
  }

  lines.push("---", "", "## Technical Stack Inventory", "");

  for (const cat of workshopCategories) {
    lines.push(`### ${cat.index}. ${cat.name} — ${cat.annotation}`);
    lines.push("");
    for (const item of cat.items) {
      lines.push(`- **${item.name}:** ${item.role}`);
    }
    lines.push("");
  }

  lines.push("---", "", "## Detailed Project Case Studies", "");

  for (const project of projects) {
    const caseUrl = `${siteUrl}/projects/${project.slug}`;
    lines.push(`### ${project.issueNumber}: ${project.title} — ${project.subtitle}`);
    lines.push("");
    lines.push(`- **Case Study URL:** ${caseUrl}`);
    lines.push(`- **Category:** ${project.category}`);
    if (project.highlightBadge) {
      lines.push(`- **Highlight:** ${project.highlightBadge}`);
    }
    lines.push(`- **GitHub Repository:** ${project.github}`);
    if (project.live) {
      lines.push(`- **Live Deployment:** ${project.live}`);
    }
    lines.push(`- **Technology Stack:** ${project.stack.join(", ")}`);
    lines.push("");
    lines.push(`**Summary:** ${project.summary}`);
    lines.push("");
    lines.push(`**Problem:** ${project.problem}`);
    lines.push("");
    lines.push(`**Technical Approach:** ${project.approach}`);
    lines.push("");
    lines.push(`**System Architecture:** ${project.architectureSummary}`);
    if (project.architectureNodes.length > 0) {
      lines.push("");
      lines.push(
        `**Architecture Components:** ${project.architectureNodes
          .map((n) => `${n.label} (${n.sublabel})`)
          .join(" -> ")}`,
      );
    }
    if (project.challenges.length > 0) {
      lines.push("");
      lines.push("**Engineering Challenges:**");
      for (const challenge of project.challenges) {
        lines.push(`- ${challenge}`);
      }
    }
    lines.push("");
    lines.push(`**Outcome:** ${project.outcome}`);
    lines.push("");
  }

  lines.push("---", "", "## Experience, Certifications & Education", "");

  for (const entry of journeyEntries) {
    const locationPart = entry.location ? ` (${entry.location})` : "";
    lines.push(`### ${entry.title} — ${entry.organization}${locationPart}`);
    lines.push("");
    lines.push(`- **Category:** ${entry.category}`);
    lines.push(`- **Period:** ${entry.period}`);
    if (entry.verificationUrl) {
      lines.push(
        `- **Verification:** ${entry.verificationLabel ?? "Verify"} (${entry.verificationUrl})`,
      );
    }
    lines.push("");
    lines.push(entry.summary);
    if (entry.details.length > 0) {
      lines.push("");
      for (const detail of entry.details) {
        lines.push(`- ${detail}`);
      }
    }
    lines.push("");
  }

  return lines.join("\n");
}
