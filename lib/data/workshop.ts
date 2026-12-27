export interface WorkshopCategory {
  id: string;
  index: string;
  name: string;
  annotation: string;
  items: {
    name: string;
    role: string;
  }[];
}

export const workshopCategories: WorkshopCategory[] = [
  {
    id: "cloud",
    index: "01",
    name: "Cloud",
    annotation: "AWS infrastructure & managed runtime services",
    items: [
      { name: "AWS", role: "Core cloud platform (DVA-C02 certified)" },
      { name: "ECS", role: "Containerized Fargate task orchestration" },
      { name: "Lambda", role: "Event-driven serverless compute" },
      { name: "S3", role: "Presigned media & object storage pipelines" },
      { name: "API Gateway", role: "Managed HTTP & REST ingress" },
      { name: "Cognito", role: "Identity pools & user authentication" },
      { name: "CloudFront", role: "Global edge media delivery" },
      { name: "EventBridge", role: "Scheduled & event-routed workflows" },
    ],
  },
  {
    id: "backend",
    index: "02",
    name: "Backend",
    annotation: "API runtimes, typed RPC & service orchestration",
    items: [
      { name: "Node.js", role: "Fastify & tRPC event-driven services" },
      { name: "Python", role: "APIs, ML inference & cloud automation" },
      { name: "FastAPI", role: "High-throughput typed REST services" },
      { name: "Java", role: "Object-oriented backend engineering" },
    ],
  },
  {
    id: "frontend",
    index: "03",
    name: "Frontend",
    annotation: "Component architecture & typed interfaces",
    items: [
      { name: "React", role: "Modular UI systems & state flows" },
      { name: "Next.js", role: "App Router, SSR & performance builds" },
      { name: "Angular", role: "Structured enterprise web applications" },
      { name: "TypeScript", role: "End-to-end static type safety" },
    ],
  },
  {
    id: "devops",
    index: "04",
    name: "DevOps",
    annotation: "Declarative provisioning & delivery pipelines",
    items: [
      { name: "Docker", role: "Reproducible container builds" },
      { name: "Terraform", role: "Infrastructure as Code for AWS" },
      { name: "CI/CD", role: "Automated testing & pipeline orchestration" },
      { name: "Kubernetes", role: "Container scheduling & deployment" },
      { name: "Ansible", role: "Configuration automation" },
    ],
  },
  {
    id: "security",
    index: "05",
    name: "Security",
    annotation: "Cloud security controls, API validation & audit tooling",
    items: [
      { name: "IAM", role: "Least-privilege cloud access & role policies" },
      { name: "API Security", role: "CORS, auth boundaries & request validation" },
      { name: "Postman", role: "API security testing & endpoint validation" },
      { name: "AWS WAF", role: "Web application firewall & traffic filtering" },
      { name: "AWS KMS", role: "Managed encryption keys & data protection" },
      { name: "AWS CloudTrail", role: "Cloud audit trails & security visibility" },
    ],
  },
  {
    id: "databases",
    index: "06",
    name: "Databases",
    annotation: "Relational, document & serverless persistence",
    items: [
      { name: "PostgreSQL", role: "Relational schemas with Drizzle ORM" },
      { name: "MySQL", role: "Structured transactional data" },
      { name: "MongoDB", role: "Flexible document persistence" },
      { name: "DynamoDB", role: "Serverless AWS state tracking" },
    ],
  },
];
