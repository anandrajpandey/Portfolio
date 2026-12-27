export interface JourneyEntry {
  id: string;
  marker: string;
  period: string;
  category: "EXPERIENCE" | "CERTIFICATION" | "MILESTONE" | "EDUCATION";
  title: string;
  organization: string;
  location?: string;
  summary: string;
  details: string[];
  badgeImage?: string;
  verificationUrl?: string;
  verificationLabel?: string;
}

export const journeyEntries: JourneyEntry[] = [
  {
    id: "aws-dva-c02",
    marker: "NODE 01",
    period: "ACTIVE CREDENTIAL",
    category: "CERTIFICATION",
    title: "AWS Certified Developer — Associate (DVA-C02)",
    organization: "Amazon Web Services",
    summary:
      "Validated proficiency in designing, developing, deploying, and debugging cloud-native and serverless applications on AWS.",
    details: [
      "Strong applied focus on AWS Lambda, API Gateway, DynamoDB, S3, ECS Fargate, EventBridge, SQS/SNS, and least-privilege IAM.",
      "Directly reinforces production Infrastructure-as-Code patterns built with Terraform.",
    ],
    badgeImage: "/aws-certified-developer-associate (1).png",
    verificationUrl:
      "https://www.credly.com/users/anand-raj-pandey/badges#credly",
    verificationLabel: "Verify on Credly",
  },
  {
    id: "varicash-sde-intern",
    marker: "NODE 02",
    period: "DEC 21 — PRESENT",
    category: "EXPERIENCE",
    title: "SDE Intern",
    organization: "Varicash",
    summary:
      "Software Development Engineer Intern contributing to backend engineering, API development, and scalable application features.",
    details: [
      "Building and iterating on production software components, backend APIs, and dependable service workflows.",
      "Collaborating with the engineering team on implementation, debugging, API testing, and maintainable architecture.",
    ],
  },
  {
    id: "albus-security-internship",
    marker: "NODE 03",
    period: "SEP 2024 — FEB 2025",
    category: "EXPERIENCE",
    title: "Security Intern",
    organization: "Association for Cybersecurity by Albus Security",
    location: "Remote",
    summary:
      "Hands-on security testing and assessment across production-grade web applications within a 6-member cybersecurity team.",
    details: [
      "Tested production-level web applications for XSS, CSRF, SQL injection, and broader application-layer weaknesses.",
      "Collaborated with a 6-member cybersecurity team to document findings, verify patches, and translate security issues into actionable engineering remediation.",
      "Researched Web3 security models and decentralized application (dApp) architectures.",
    ],
  },
  {
    id: "education-dsatm",
    marker: "NODE 04",
    period: "EXPECTED JUN 2026",
    category: "EDUCATION",
    title: "B.E. in Information Science",
    organization: "Dayananda Sagar Academy of Technology and Management",
    location: "Bengaluru · Affiliated with VTU",
    summary:
      "Undergraduate engineering foundation in systems design, algorithms, databases, networking, and software architecture.",
    details: [
      "Current academic standing: CGPA 8.5.",
      "Focused coursework and independent builds spanning cloud infrastructure, backend APIs, and web security.",
    ],
  },
];
