export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  accent?: boolean;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectCaseStudy {
  slug: string;
  issueNumber: string;
  title: string;
  subtitle: string;
  category: string;
  summary: string;
  highlightBadge?: string;
  problem: string;
  approach: string;
  architectureSummary: string;
  architectureNodes: ArchitectureNode[];
  architectureEdges: ArchitectureEdge[];
  challenges: string[];
  outcome: string;
  stack: string[];
  github: string;
  live?: string;
  featured: boolean;
}

export const projects: ProjectCaseStudy[] = [
  {
    slug: "ai-cicd-orchestrator",
    issueNumber: "CASE 01",
    title: "AI-Powered CI/CD Orchestrator",
    subtitle: "Autonomous Multi-Agent Pipeline Diagnostics",
    category: "DEVOPS / AI ORCHESTRATION",
    summary:
      "Real-time, event-driven CI/CD orchestration platform that intercepts pipeline failures, runs a multi-LLM debate workflow via Google ADK, and visualizes code-level mitigations.",
    problem:
      "CI/CD build failures frequently stall delivery behind dense, fragmented error logs. Developers spend significant manual effort parsing stack traces, isolating root causes, and verifying safe fixes across repository changes.",
    approach:
      "Engineered a real-time, event-driven orchestration backend using Fastify, Node.js, tRPC, and PostgreSQL with Drizzle ORM, paired with a Next.js visual workspace. Integrated Google Agent Development Kit (ADK) with Llama/Groq models so specialized agents independently analyze failing logs, cross-challenge diagnoses in a structured debate workflow, and synthesize targeted code-level mitigations.",
    architectureSummary:
      "Pipeline webhooks ingest failure events into a typed Fastify + tRPC service layer backed by PostgreSQL (Drizzle ORM). Events trigger the Google ADK multi-agent debate runtime, streaming structured agent deliberations and proposed patches back to the Next.js dashboard.",
    architectureNodes: [
      { id: "ci", label: "CI Webhook", sublabel: "Failure Event", x: 18, y: 50 },
      { id: "api", label: "Fastify + tRPC", sublabel: "Event Router", x: 40, y: 50 },
      { id: "adk", label: "Google ADK", sublabel: "Multi-LLM Debate", x: 65, y: 28, accent: true },
      { id: "db", label: "PostgreSQL", sublabel: "Drizzle ORM", x: 65, y: 74 },
      { id: "ui", label: "Next.js UI", sublabel: "Trace & Fix View", x: 88, y: 50 },
    ],
    architectureEdges: [
      { from: "ci", to: "api" },
      { from: "api", to: "adk" },
      { from: "api", to: "db" },
      { from: "adk", to: "ui" },
      { from: "db", to: "ui" },
    ],
    challenges: [
      "Coordinating structured multi-agent turns without losing deterministic state across concurrent failure events.",
      "Designing typed tRPC and Drizzle schemas capable of storing and visualizing multi-step agent debate transcripts in real time.",
      "Containerizing the full backend and orchestration workflow cleanly with Docker for reproducible local and server runs.",
    ],
    outcome:
      "Delivered an end-to-end event-driven diagnostics platform that automatically intercepts CI failures, visualizes agent reasoning chains, and surfaces concrete remediation guidance to cut manual debugging effort.",
    stack: [
      "Next.js",
      "Fastify",
      "TypeScript",
      "tRPC",
      "Drizzle ORM",
      "PostgreSQL",
      "Google ADK",
      "Docker",
      "Tailwind CSS",
    ],
    github: "https://github.com/anandrajpandey/cicd-developement",
    featured: true,
  },
  {
    slug: "incentra",
    issueNumber: "CASE 02",
    title: "Incentra",
    subtitle: "Cloud-Native AI-Enhanced Streaming Platform",
    category: "AWS SERVERLESS / MEDIA",
    summary:
      "Interactive video streaming platform powered by AWS S3, Lambda, CloudFront, DynamoDB, and Terraform IaC, featuring a timestamp-aware AI companion and HLS playback.",
    highlightBadge: "LIVE DEPLOYMENT",
    problem:
      "Conventional video streaming interfaces isolate playback from context-aware discovery and community reactions, while secure video upload, transcoding delivery, and operational tooling require reliable cloud infrastructure.",
    approach:
      "Built a full-stack streaming platform on Next.js, React, and TypeScript backed by an AWS serverless media pipeline provisioned via Terraform. Combined HLS playback with a timestamp-aware 'Second Seat' AI companion, spoiler-safe reactions, subtitle-driven scene analysis, adaptive discovery, and admin content workflows.",
    architectureSummary:
      "Media assets upload securely into Amazon S3, processed via AWS Lambda and served globally through CloudFront HLS distribution. API Gateway and Lambda coordinate DynamoDB metadata, subtitle scene context, and companion interactions, all managed declaratively via Terraform.",
    architectureNodes: [
      { id: "client", label: "Next.js Player", sublabel: "HLS + AI Companion", x: 16, y: 50 },
      { id: "cf", label: "CloudFront", sublabel: "HLS Delivery", x: 42, y: 24, accent: true },
      { id: "apigw", label: "API Gateway", sublabel: "Media & Scene API", x: 42, y: 76 },
      { id: "s3", label: "Amazon S3", sublabel: "Secure Storage", x: 70, y: 24 },
      { id: "lambda", label: "AWS Lambda", sublabel: "DynamoDB State", x: 70, y: 76 },
      { id: "tf", label: "Terraform", sublabel: "IaC Provisioning", x: 90, y: 50 },
    ],
    architectureEdges: [
      { from: "client", to: "cf" },
      { from: "client", to: "apigw" },
      { from: "cf", to: "s3" },
      { from: "apigw", to: "lambda" },
      { from: "lambda", to: "s3" },
      { from: "tf", to: "s3" },
      { from: "tf", to: "lambda" },
    ],
    challenges: [
      "Synchronizing AI companion context and spoiler-safe reactions accurately against playback timestamps and subtitle segments.",
      "Designing secure upload, storage, and HLS edge delivery pipelines across S3, Lambda, API Gateway, and CloudFront.",
      "Codifying the AWS infrastructure cleanly in Terraform for consistent deployment and media operations.",
    ],
    outcome:
      "Shipped a live interactive streaming platform combining serverless AWS media delivery, Terraform-managed infrastructure, and context-aware AI viewing features.",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "AWS Lambda",
      "API Gateway",
      "DynamoDB",
      "S3",
      "CloudFront",
      "Terraform",
      "HLS",
    ],
    github: "https://github.com/anandrajpandey",
    live: "https://inc3ntra.netlify.app",
    featured: true,
  },
  {
    slug: "api-health-monitoring",
    issueNumber: "CASE 03",
    title: "API Health Monitoring System",
    subtitle: "Event-Driven Cloud Uptime & Alerting Platform",
    category: "CLOUD INFRASTRUCTURE / SRE",
    summary:
      "Fault-tolerant AWS monitoring architecture built with Terraform IaC, EventBridge, Lambda, SQS, ECS Fargate, DynamoDB, and SNS for scalable external API checks.",
    highlightBadge: "EUREKATHON RUNNER-UP",
    problem:
      "Single-node uptime checkers struggle with horizontal scalability, isolated failure handling, and clean state persistence when monitoring multiple external endpoints continuously.",
    approach:
      "Designed an event-driven AWS monitoring platform fully defined in Terraform with least-privilege IAM roles. EventBridge schedules health check workflows through Lambda and SQS to containerized Python workers on ECS Fargate, persisting uptime state transitions in DynamoDB and dispatching incident notifications via SNS.",
    architectureSummary:
      "Amazon EventBridge triggers scheduled check dispatches into AWS Lambda and SQS queues. ECS Fargate containers execute concurrent health probes, record state transitions in DynamoDB, and emit alerts over Amazon SNS — all provisioned via Terraform IaC.",
    architectureNodes: [
      { id: "eb", label: "EventBridge", sublabel: "Schedule Rules", x: 15, y: 50 },
      { id: "fn", label: "AWS Lambda", sublabel: "Dispatch", x: 35, y: 50 },
      { id: "sqs", label: "Amazon SQS", sublabel: "Work Queue", x: 55, y: 50, accent: true },
      { id: "ecs", label: "ECS Fargate", sublabel: "Python Probers", x: 75, y: 50 },
      { id: "ddb", label: "DynamoDB", sublabel: "State Store", x: 92, y: 28 },
      { id: "sns", label: "Amazon SNS", sublabel: "Alert Dispatch", x: 92, y: 74 },
    ],
    architectureEdges: [
      { from: "eb", to: "fn" },
      { from: "fn", to: "sqs" },
      { from: "sqs", to: "ecs" },
      { from: "ecs", to: "ddb" },
      { from: "ecs", to: "sns" },
    ],
    challenges: [
      "Decoupling scheduled check dispatch from worker execution using SQS so bursts do not drop probes.",
      "Enforcing least-privilege IAM policies across EventBridge, Lambda, ECS Fargate, DynamoDB, and SNS inside Terraform modules.",
      "Tracking state transitions cleanly so alerts fire meaningfully when endpoint health degrades.",
    ],
    outcome:
      "Delivered a horizontally scalable, Terraform-provisioned AWS monitoring platform and secured the Runner-Up position at Eurekathon.",
    stack: [
      "AWS Lambda",
      "EventBridge",
      "ECS Fargate",
      "SQS",
      "SNS",
      "DynamoDB",
      "Terraform",
      "Docker",
      "Python",
    ],
    github:
      "https://github.com/anandrajpandey/API-Health-Check-Monitoring-System",
    featured: true,
  },
  {
    slug: "traceroute-anomaly-detection",
    issueNumber: "CASE 04",
    title: "Traceroute Anomaly Detection",
    subtitle: "ML-Backed Network Hop & Latency Inspector",
    category: "SECURITY / NETWORK ML",
    summary:
      "FastAPI service pairing live traceroute/tracert execution with Scikit-learn Isolation Forest modeling to flag abnormal hops, unexpected IPs, and latency spikes.",
    problem:
      "Raw traceroute output is tedious to inspect manually when diagnosing routing anomalies, unexpected intermediate IP addresses, or intermittent network latency spikes.",
    approach:
      "Built a Python FastAPI service that executes traceroute/tracert against target hosts, extracts hop latency and routing features with NumPy, and evaluates them using a Scikit-learn Isolation Forest model. Exposed the diagnostic workflow as a structured JSON API protected with CORS middleware and iterative validation.",
    architectureSummary:
      "Client requests hit a FastAPI endpoint with CORS middleware, triggering traceroute execution. Hop metrics are parsed into NumPy feature arrays, scored by an Isolation Forest anomaly detector, and returned as structured JSON anomaly reports.",
    architectureNodes: [
      { id: "req", label: "Target Host", sublabel: "API Request", x: 16, y: 50 },
      { id: "api", label: "FastAPI", sublabel: "CORS & Validation", x: 38, y: 50 },
      { id: "trace", label: "Traceroute", sublabel: "Hop Telemetry", x: 60, y: 28 },
      { id: "ml", label: "Isolation Forest", sublabel: "NumPy + Sklearn", x: 60, y: 74, accent: true },
      { id: "json", label: "JSON Report", sublabel: "Anomaly Flags", x: 86, y: 50 },
    ],
    architectureEdges: [
      { from: "req", to: "api" },
      { from: "api", to: "trace" },
      { from: "trace", to: "ml" },
      { from: "ml", to: "json" },
    ],
    challenges: [
      "Normalizing noisy traceroute hop responses and timeouts across varying network paths into consistent NumPy feature vectors.",
      "Tuning unsupervised Isolation Forest thresholds to flag genuine latency spikes and unexpected IPs without overwhelming false positives.",
      "Structuring clean JSON responses for straightforward integration into external monitoring and security tooling.",
    ],
    outcome:
      "Produced a lightweight, integration-ready security diagnostics API that turns raw network path traces into actionable, structured anomaly signals.",
    stack: ["FastAPI", "Python", "Scikit-learn", "NumPy", "Isolation Forest", "API Security"],
    github: "https://github.com/anandrajpandey/Tracert",
    featured: false,
  },
  {
    slug: "ethereum-bounty-management",
    issueNumber: "CASE 05",
    title: "Incentiv3 — Ethereum Bounty Management",
    subtitle: "Trustless Bug Bounty & Task Settlement Protocol",
    category: "WEB3 / SMART CONTRACTS",
    summary:
      "Decentralized bug bounty management platform on Ethereum using Solidity smart contracts, IPFS/Pinata storage, and wallet-signed verification for transparent reward allocation.",
    highlightBadge: "STATE IDEATHON WINNER",
    problem:
      "Traditional bug bounty and freelance task platforms rely on opaque intermediaries for submission verification, ownership disputes, and payout execution.",
    approach:
      "Architected a decentralized bounty workflow on Ethereum with Solidity smart contracts handling bounty creation, submission tracking, and trustless reward distribution. Built a Next.js and Ethers.js client integrating IPFS uploads via Pinata and wallet-signed ownership verification.",
    architectureSummary:
      "Contributors interact through a Next.js + Ethers.js frontend using cryptographic wallet signatures. Submission artifacts are pinned to IPFS via Pinata while Solidity smart contracts on Ethereum govern state transitions and trustless bounty payouts.",
    architectureNodes: [
      { id: "wallet", label: "Wallet Client", sublabel: "Next.js + Ethers.js", x: 18, y: 50 },
      { id: "ipfs", label: "IPFS / Pinata", sublabel: "Artifact Storage", x: 52, y: 26 },
      { id: "eth", label: "Solidity Contract", sublabel: "Ethereum State", x: 52, y: 74, accent: true },
      { id: "payout", label: "Settlement", sublabel: "Trustless Payout", x: 86, y: 50 },
    ],
    architectureEdges: [
      { from: "wallet", to: "ipfs" },
      { from: "wallet", to: "eth" },
      { from: "ipfs", to: "eth" },
      { from: "eth", to: "payout" },
    ],
    challenges: [
      "Designing smart contract state transitions that keep bounty submission, verification, and reward release transparent and tamper-resistant.",
      "Pairing off-chain IPFS artifact storage (Pinata) cleanly with on-chain references and wallet-signed ownership verification.",
      "Ensuring reliable stakeholder workflows across bounty issuers and security researchers.",
    ],
    outcome:
      "Built a functional decentralized bounty platform with blockchain-backed integrity and won a state-level Ideathon for the system.",
    stack: [
      "Solidity",
      "Ethereum",
      "Smart Contracts",
      "Next.js",
      "Ethers.js",
      "IPFS / Pinata",
      "Web3",
    ],
    github: "https://github.com/anandrajpandey/Incentiv3",
    featured: false,
  },
];

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return projects.find((project) => project.slug === slug);
}
