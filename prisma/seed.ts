import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.gigProposal.deleteMany();
  await prisma.gig.deleteMany();
  await prisma.hireInquiry.deleteMany();
  await prisma.project.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Seed Client User
  const clientUser = await prisma.user.create({
    data: {
      email: "client@acme.io",
      username: "acme-hiring",
      role: "CLIENT",
      passwordHash,
    },
  });

  // 2. Seed Coders
  const codersData = [
    {
      email: "amina@devgig.io",
      username: "amina-k",
      fullName: "Amina Kamau",
      headline: "Senior Full-Stack Engineer | Next.js, Rust & Distributed Systems",
      bio: "Building high-throughput fintech APIs, payment orchestration pipelines, and crisp React interfaces for 6+ years.",
      location: "Nairobi, KE (UTC+3)",
      hourlyRate: 85,
      yearsExperience: 6,
      availability: "AVAILABLE",
      githubUrl: "https://github.com/example-amina",
      websiteUrl: "https://amina.dev",
      skills: [
        { name: "TypeScript", category: "Language", proficiency: 95, years: 6 },
        { name: "Next.js", category: "Framework", proficiency: 92, years: 4 },
        { name: "Rust", category: "Language", proficiency: 82, years: 3 },
        { name: "PostgreSQL", category: "Database", proficiency: 90, years: 5 },
      ],
      projects: [
        {
          title: "PayFlow Ledger",
          tagline: "Double-entry settlement engine handling 12k tx/min",
          description: "Designed an idempotent webhook processor and real-time reconciliation dashboard for multi-currency mobile money payouts.",
          caseStudy: "Used Rust + Tokio workers backed by PostgreSQL advisory locks to guarantee zero duplicate disbursements under retry storms.",
          techStack: "Rust,PostgreSQL,Next.js,Docker",
          liveUrl: "https://example.com/payflow",
          repoUrl: "https://github.com/example/payflow",
          featured: true,
        },
        {
          title: "EdgeMetrics UI",
          tagline: "Zero-latency observability explorer",
          description: "Built streaming log tailing and flamegraph visualizations over WebSockets.",
          techStack: "TypeScript,React,TailwindCSS",
          repoUrl: "https://github.com/example/edgemetrics",
          featured: false,
        },
      ],
    },
    {
      email: "marcus@devgig.io",
      username: "marcus-chen",
      fullName: "Marcus Chen",
      headline: "AI Systems & Python Backend Architect",
      bio: "Specialized in RAG pipelines, vector search optimization, and FastAPI microservices.",
      location: "Singapore (UTC+8)",
      hourlyRate: 110,
      yearsExperience: 7,
      availability: "OPEN_TO_OFFERS",
      githubUrl: "https://github.com/example-marcus",
      websiteUrl: "https://marcuschen.ai",
      skills: [
        { name: "Python", category: "Language", proficiency: 96, years: 7 },
        { name: "FastAPI", category: "Framework", proficiency: 93, years: 4 },
        { name: "PyTorch", category: "AI / ML", proficiency: 84, years: 4 },
        { name: "Redis", category: "Database", proficiency: 88, years: 5 },
      ],
      projects: [
        {
          title: "DocuSynth",
          tagline: "Hybrid BM25 + semantic retrieval pipeline for legal teams",
          description: "Reduced hallucination rate by 41% using deterministic citation verification.",
          caseStudy: "Combined sparse BM25 scoring with Qdrant dense embeddings and reranked top-20 chunks via cross-encoder.",
          techStack: "Python,FastAPI,Qdrant,Next.js",
          liveUrl: "https://example.com/docusynth",
          featured: true,
        },
      ],
    },
    {
      email: "elena@devgig.io",
      username: "elena-rossi",
      fullName: "Elena Rossi",
      headline: "Creative Frontend & Design Systems Engineer",
      bio: "Crafting accessible, 60fps web applications, component libraries, and WebGL product showcases.",
      location: "Milan, IT (UTC+1)",
      hourlyRate: 75,
      yearsExperience: 5,
      availability: "NOT_AVAILABLE",
      githubUrl: "https://github.com/example-elena",
      skills: [
        { name: "React", category: "Framework", proficiency: 95, years: 5 },
        { name: "TypeScript", category: "Language", proficiency: 90, years: 4 },
        { name: "Three.js", category: "Framework", proficiency: 85, years: 3 },
        { name: "Tailwind CSS", category: "Framework", proficiency: 96, years: 4 },
      ],
      projects: [
        {
          title: "Prism UI Kit",
          tagline: "48 accessible headless React primitives",
          description: "WCAG AA compliant design system adopted by 14 SaaS startups.",
          techStack: "React,TypeScript,Tailwind CSS,Storybook",
          repoUrl: "https://github.com/example/prism-ui",
          featured: true,
        },
      ],
    },
    {
      email: "devon@devgig.io",
      username: "devon-brooks",
      fullName: "Devon Brooks",
      headline: "Cloud Infrastructure & Go Platform Engineer",
      bio: "Kubernetes automation, Terraform modules, and resilient Go services. Ready for short or long-term contracts.",
      location: "Austin, US (UTC-6)",
      hourlyRate: 95,
      yearsExperience: 8,
      availability: "AVAILABLE",
      githubUrl: "https://github.com/example-devon",
      skills: [
        { name: "Go", category: "Language", proficiency: 94, years: 6 },
        { name: "Kubernetes", category: "Cloud", proficiency: 91, years: 5 },
        { name: "Terraform", category: "DevOps", proficiency: 89, years: 5 },
        { name: "AWS", category: "Cloud", proficiency: 90, years: 7 },
      ],
      projects: [
        {
          title: "KubePulse",
          tagline: "Lightweight cluster cost & right-sizing operator",
          description: "Cut staging cloud bills by 38% across 200+ microservices.",
          techStack: "Go,Kubernetes,Prometheus",
          repoUrl: "https://github.com/example/kubepulse",
          featured: true,
        },
      ],
    },
  ];

  const createdCoders = [];
  for (const c of codersData) {
    const u = await prisma.user.create({
      data: {
        email: c.email,
        username: c.username,
        role: "CODER",
        passwordHash,
        profile: {
          create: {
            fullName: c.fullName,
            headline: c.headline,
            bio: c.bio,
            location: c.location,
            hourlyRate: c.hourlyRate,
            yearsExperience: c.yearsExperience,
            availability: c.availability,
            githubUrl: c.githubUrl,
            websiteUrl: c.websiteUrl,
            skills: { create: c.skills },
            projects: { create: c.projects },
          },
        },
      },
      include: { profile: true },
    });
    createdCoders.push(u);
  }

  // 3. Seed Open Gigs from Client
  const gig1 = await prisma.gig.create({
    data: {
      clientId: clientUser.id,
      title: "Build Multi-Tenant SaaS Billing Portal (Stripe + Next.js)",
      company: "Acme Cloud Labs",
      description:
        "We need an experienced full-stack engineer to implement subscription tiers, webhook syncing, usage metering, and an admin billing dashboard.",
      techRequired: "Next.js,TypeScript,PostgreSQL,Stripe",
      budgetType: "FIXED",
      budgetMin: 3500,
      budgetMax: 5500,
      timeline: "2-4 weeks",
      remote: true,
      status: "OPEN",
    },
  });

  await prisma.gig.create({
    data: {
      clientId: clientUser.id,
      title: "Kubernetes Zero-Downtime Migration & CI/CD Hardening",
      company: "Acme Cloud Labs",
      description:
        "Migrating 14 microservices from ECS to EKS with Terraform IaC, GitHub Actions OIDC, and Prometheus alerting.",
      techRequired: "Kubernetes,Terraform,AWS,Go",
      budgetType: "HOURLY",
      budgetMin: 80,
      budgetMax: 115,
      timeline: "1-3 months",
      remote: true,
      status: "OPEN",
    },
  });

  // 4. Seed Sample Review, Bookmark, Inquiry & Proposal
  if (createdCoders[0]?.profile) {
    await prisma.review.create({
      data: {
        profileId: createdCoders[0].profile.id,
        authorId: clientUser.id,
        rating: 5,
        comment: "Amina shipped our payout webhook pipeline ahead of schedule with rock-solid tests.",
      },
    });

    await prisma.bookmark.create({
      data: {
        clientId: clientUser.id,
        profileId: createdCoders[0].profile.id,
      },
    });

    await prisma.hireInquiry.create({
      data: {
        profileId: createdCoders[0].profile.id,
        clientName: "Sarah Lin",
        clientEmail: "sarah@fintechco.io",
        company: "FintechCo",
        budget: "$4,500 fixed",
        message: "Looking for help auditing and scaling our settlement webhook service next month.",
        status: "PENDING",
      },
    });

    await prisma.gigProposal.create({
      data: {
        gigId: gig1.id,
        coderId: createdCoders[0].id,
        proposedRate: 4500,
        estimatedTime: "3 weeks",
        coverLetter:
          "I have built idempotent billing and ledger flows in Next.js + PostgreSQL. Happy to walk through PayFlow architecture.",
      },
    });
  }

  console.log("Seeded 4 coders, 1 client (client@acme.io / password123), 2 gigs, reviews, inquiries & proposals!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });