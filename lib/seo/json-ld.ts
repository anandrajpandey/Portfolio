import type { PortfolioContent } from "@/lib/cms/types";
import type { ProjectCaseStudy } from "@/lib/data/projects";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo/site-url";

type JsonLdObject = Record<string, unknown>;

function parseLocation(location: string): JsonLdObject {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return {
      "@type": "PostalAddress",
      addressLocality: parts[0],
      addressCountry: parts[parts.length - 1],
    };
  }

  return {
    "@type": "PostalAddress",
    addressLocality: location,
  };
}

function collectKnowsAbout(content: PortfolioContent): string[] {
  const seen = new Set<string>();
  const skills: string[] = [];

  const push = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    skills.push(trimmed);
  };

  for (const category of content.workshopCategories) {
    push(category.name);
    for (const item of category.items) {
      push(item.name);
    }
  }

  for (const cap of content.capabilities) {
    push(cap.title);
    for (const tech of cap.stack) {
      push(tech);
    }
  }

  return skills;
}

function collectSameAs(content: PortfolioContent): string[] {
  const urls = new Set<string>();
  const add = (url?: string) => {
    if (url && /^https?:\/\//i.test(url.trim())) {
      urls.add(url.trim());
    }
  };

  add(content.profile.github);
  add(content.profile.linkedin);
  for (const entry of content.journeyEntries) {
    add(entry.verificationUrl);
  }

  return Array.from(urls);
}

/**
 * Builds the homepage Schema.org @graph (WebSite, ProfilePage, Person,
 * Credentials, Experience, Education, and Project ItemList).
 */
export function buildHomeJsonLd(
  content: PortfolioContent,
  siteUrl = getSiteUrl(),
): JsonLdObject {
  const { profile, projects, journeyEntries, capabilities } = content;
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const profilePageId = `${siteUrl}/#profilepage`;
  const projectsListId = `${siteUrl}/#projects`;

  const certifications = journeyEntries.filter(
    (entry) => entry.category === "CERTIFICATION",
  );
  const experiences = journeyEntries.filter(
    (entry) => entry.category === "EXPERIENCE",
  );
  const educations = journeyEntries.filter(
    (entry) => entry.category === "EDUCATION",
  );

  const currentExperience =
    experiences.find((entry) => /present/i.test(entry.period)) ?? experiences[0];

  const knowsAbout = collectKnowsAbout(content);

  const personNode: JsonLdObject = {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.role,
    description: profile.headlineSupport,
    email: `mailto:${profile.email}`,
    telephone: profile.phone,
    address: parseLocation(profile.location),
    sameAs: collectSameAs(content),
    knowsAbout,
    hasOccupation: {
      "@type": "Occupation",
      name: profile.role,
      description: capabilities.map((c) => `${c.title}: ${c.tagline}`).join(" | "),
      skills: knowsAbout.join(", "),
    },
    subjectOf: [
      {
        "@type": "DigitalDocument",
        name: `${profile.name} — Resume (PDF)`,
        url: toAbsoluteUrl(profile.resume, siteUrl),
        encodingFormat: "application/pdf",
      },
      {
        "@type": "CreativeWork",
        name: `${profile.name} — AI-Readable Portfolio Summary (llms.txt)`,
        url: `${siteUrl}/llms.txt`,
        encodingFormat: "text/plain",
      },
    ],
  };

  if (currentExperience) {
    personNode.worksFor = {
      "@type": "Organization",
      name: currentExperience.organization,
    };
  }

  if (educations.length > 0) {
    personNode.alumniOf = educations.map((edu) => ({
      "@type": "CollegeOrUniversity",
      name: edu.organization,
      ...(edu.location ? { address: edu.location } : {}),
    }));
  }

  if (certifications.length > 0) {
    personNode.hasCredential = certifications.map((cert) => ({
      "@type": "EducationalOccupationalCredential",
      name: cert.title,
      description: cert.summary,
      credentialCategory: "certification",
      recognizedBy: {
        "@type": "Organization",
        name: cert.organization,
      },
      ...(cert.verificationUrl ? { url: cert.verificationUrl } : {}),
    }));
  }

  const websiteNode: JsonLdObject = {
    "@type": "WebSite",
    "@id": websiteId,
    url: siteUrl,
    name: `${profile.name} — ${profile.role}`,
    description: profile.headlineSupport,
    inLanguage: "en",
    author: { "@id": personId },
    publisher: { "@id": personId },
  };

  const profilePageNode: JsonLdObject = {
    "@type": "ProfilePage",
    "@id": profilePageId,
    url: siteUrl,
    name: `${profile.name} — ${profile.role}`,
    description: profile.headlineSupport,
    inLanguage: "en",
    dateModified: content.meta.updatedAt,
    isPartOf: { "@id": websiteId },
    mainEntity: { "@id": personId },
    about: { "@id": personId },
  };

  const projectsListNode: JsonLdObject = {
    "@type": "ItemList",
    "@id": projectsListId,
    name: `Selected Engineering Case Studies by ${profile.name}`,
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/projects/${project.slug}`,
      item: {
        "@type": "SoftwareSourceCode",
        "@id": `${siteUrl}/projects/${project.slug}#project`,
        name: project.title,
        alternateName: project.subtitle,
        description: project.summary,
        url: `${siteUrl}/projects/${project.slug}`,
        codeRepository: project.github,
        applicationCategory: project.category,
        programmingLanguage: project.stack,
        keywords: project.stack.join(", "),
        author: { "@id": personId },
      },
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [websiteNode, profilePageNode, personNode, projectsListNode],
  };
}

/**
 * Builds dedicated Schema.org @graph (TechArticle + SoftwareSourceCode +
 * BreadcrumbList) for an individual `/projects/[slug]` case study page.
 */
export function buildProjectJsonLd(
  project: ProjectCaseStudy,
  content: PortfolioContent,
  siteUrl = getSiteUrl(),
): JsonLdObject {
  const projectUrl = `${siteUrl}/projects/${project.slug}`;
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;

  const sameAs = [project.github, project.live].filter(
    (value): value is string => Boolean(value && /^https?:\/\//i.test(value)),
  );

  const caseStudyNode: JsonLdObject = {
    "@type": ["TechArticle", "SoftwareSourceCode"],
    "@id": `${projectUrl}#case-study`,
    url: projectUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": projectUrl,
    },
    name: project.title,
    headline: `${project.title} — ${project.subtitle}`,
    alternativeHeadline: project.subtitle,
    description: project.summary,
    abstract: project.problem,
    articleSection: project.category,
    applicationCategory: project.category,
    codeRepository: project.github,
    programmingLanguage: project.stack,
    keywords: project.stack.join(", "),
    inLanguage: "en",
    dateModified: content.meta.updatedAt,
    isPartOf: { "@id": websiteId },
    author: {
      "@type": "Person",
      "@id": personId,
      name: content.profile.name,
      url: siteUrl,
      jobTitle: content.profile.role,
    },
    creator: { "@id": personId },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const breadcrumbNode: JsonLdObject = {
    "@type": "BreadcrumbList",
    "@id": `${projectUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Selected Work",
        item: `${siteUrl}/#work`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: project.title,
        item: projectUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [caseStudyNode, breadcrumbNode],
  };
}
