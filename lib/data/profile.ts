export interface NavItem {
  id: string;
  label: string;
  index: string;
}

export interface CapabilityItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  stack: string[];
}

export const profile = {
  name: "Anand Raj Pandey",
  shortName: "ANAND RAJ PANDEY®",
  role: "Cloud & Backend Systems Engineer",
  headlineSupport:
    "I architect AWS-native cloud platforms, distributed backend APIs, and security-first software — engineered for speed, clarity, and production resilience.",
  location: "Bengaluru, India",
  email: "anandrajpandey75@gmail.com",
  phone: "+91 866-086-2307",
  github: "https://github.com/anandrajpandey",
  linkedin: "https://linkedin.com/in/anand-raj-pandey-4231a827a",
  resume: "/resume_aiml.pdf",
  certificationShort: "AWS Certified Developer — Associate (DVA-C02)",
  availability: "Open to Software & Cloud Roles",
} as const;

export const navItems: NavItem[] = [
  { id: "work", label: "Work", index: "01" },
  { id: "capabilities", label: "Capabilities", index: "02" },
  { id: "stack", label: "Stack", index: "03" },
  { id: "journey", label: "Journey", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
];

export const marqueeItemsTop = [
  "CLOUD ARCHITECTURE",
  "AWS DVA-C02",
  "TERRAFORM IAC",
  "BACKEND SYSTEMS",
  "EVENT-DRIVEN APIS",
  "SECURITY TESTING",
];

export const marqueeItemsBottom = [
  "NODE.JS & FASTIFY",
  "PYTHON & FASTAPI",
  "NEXT.JS & TYPESCRIPT",
  "DOCKER & ECS FARGATE",
  "GOOGLE ADK",
  "POSTGRESQL & DYNAMODB",
];

export const capabilities: CapabilityItem[] = [
  {
    id: "cloud-architecture",
    index: "01",
    title: "Cloud Engineering & IaC",
    tagline: "AWS-Native, Event-Driven, Reproducible",
    description:
      "Designing fault-tolerant AWS platforms using serverless compute, containerized workloads, and declarative Terraform modules with strict least-privilege IAM boundaries.",
    deliverables: [
      "Serverless & EventBridge / SQS / SNS pipelines",
      "Terraform Infrastructure-as-Code environments",
      "S3 + Lambda + CloudFront media delivery architectures",
    ],
    stack: ["AWS", "Terraform", "Lambda", "ECS Fargate", "S3", "CloudFront"],
  },
  {
    id: "backend-systems",
    index: "02",
    title: "Backend & Distributed APIs",
    tagline: "Typed Contracts, High Throughput, Clean Boundaries",
    description:
      "Building reliable backend services and real-time orchestration engines in Node.js, TypeScript, Python, and FastAPI backed by PostgreSQL, Drizzle ORM, and DynamoDB.",
    deliverables: [
      "End-to-end typed REST & tRPC API architectures",
      "Multi-agent AI CI/CD failure orchestration workflows",
      "Structured telemetry, state persistence & observability",
    ],
    stack: ["Node.js", "Fastify", "tRPC", "Python", "FastAPI", "PostgreSQL"],
  },
  {
    id: "application-security",
    index: "03",
    title: "Cybersecurity & Network Analysis",
    tagline: "Defensive Engineering Grounded in Production Testing",
    description:
      "Combining hands-on production web security testing (XSS, CSRF, SQL injection) with Postman API validation, AWS security controls, and ML-powered network anomaly detection.",
    deliverables: [
      "API security validation with Postman & web threat remediation",
      "Isolation Forest traceroute & latency anomaly detection",
      "Least-privilege IAM, AWS WAF/KMS & CORS/auth hardening",
    ],
    stack: ["IAM", "API Security", "Postman", "AWS WAF", "AWS KMS", "Scikit-learn"],
  },
  {
    id: "fullstack-interfaces",
    index: "04",
    title: "Interactive Web Applications",
    tagline: "Fast, Accessible, Production-Grade Frontends",
    description:
      "Pairing resilient cloud backends with responsive, type-safe Next.js, React, and Angular interfaces engineered for clarity, smooth motion, and real-world speed.",
    deliverables: [
      "Next.js App Router applications & streaming UIs",
      "Real-time operational dashboards & admin workflows",
      "Web3 wallet-signed dApp experiences with Ethers.js",
    ],
    stack: ["Next.js", "React", "TypeScript", "Angular", "Tailwind CSS", "Ethers.js"],
  },
];
