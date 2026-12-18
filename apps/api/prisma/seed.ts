import bcrypt from "bcryptjs";
import { PrismaClient, UserRole, LeadStatus, LeadPriority, ActivityType, TaskStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.organization.findUnique({
    where: { slug: "acme-enterprise" },
  });
  if (existing) {
    console.log("Seed data already exists, skipping.");
    return;
  }

  const passwordHash = await bcrypt.hash("ClientSphere123!", 10);

  const org = await prisma.organization.create({
    data: {
      name: "Acme Enterprise",
      slug: "acme-enterprise",
    },
  });

  const admin = await prisma.user.create({
    data: {
      organizationId: org.id,
      email: "admin@clientsphere.demo",
      passwordHash,
      firstName: "Rahul",
      lastName: "Mehta",
      role: UserRole.CRM_ADMIN,
    },
  });

  const manager = await prisma.user.create({
    data: {
      organizationId: org.id,
      email: "manager@clientsphere.demo",
      passwordHash,
      firstName: "Sarah",
      lastName: "Jenkins",
      role: UserRole.SALES_MANAGER,
    },
  });

  const rep = await prisma.user.create({
    data: {
      organizationId: org.id,
      email: "rep@clientsphere.demo",
      passwordHash,
      firstName: "David",
      lastName: "Chen",
      role: UserRole.SALES_REP,
    },
  });

  await prisma.user.createMany({
    data: [
      {
        organizationId: org.id,
        email: "marketing@clientsphere.demo",
        passwordHash,
        firstName: "Elena",
        lastName: "Rostova",
        role: UserRole.MARKETING_USER,
      },
      {
        organizationId: org.id,
        email: "support@clientsphere.demo",
        passwordHash,
        firstName: "Marcus",
        lastName: "Vance",
        role: UserRole.SUPPORT_USER,
      },
    ],
  });

  const team = await prisma.team.create({
    data: {
      organizationId: org.id,
      name: "Enterprise West",
      description: "West Coast Enterprise Sales Team",
      members: {
        create: [
          { userId: manager.id, isLead: true },
          { userId: rep.id, isLead: false },
        ],
      },
    },
  });

  const pipeline = await prisma.pipeline.create({
    data: {
      organizationId: org.id,
      name: "Enterprise Sales",
      isDefault: true,
      stages: {
        create: [
          { name: "New", order: 1, probability: 10 },
          { name: "Qualification", order: 2, probability: 25 },
          { name: "Proposal", order: 3, probability: 50 },
          { name: "Negotiation", order: 4, probability: 75 },
          { name: "Won", order: 5, probability: 100, isWon: true },
          { name: "Lost", order: 6, probability: 0, isLost: true },
        ],
      },
    },
    include: { stages: true },
  });

  const northstar = await prisma.company.create({
    data: {
      organizationId: org.id,
      ownerId: rep.id,
      name: "Northstar Logistics",
      industry: "Supply Chain",
      website: "https://northstar-logistics.example.com",
      domain: "northstar-logistics.example.com",
      location: "San Francisco, CA",
      employees: 450,
    },
  });

  const vertex = await prisma.company.create({
    data: {
      organizationId: org.id,
      ownerId: manager.id,
      name: "Vertex Health",
      industry: "Healthcare Tech",
      website: "https://vertexhealth.example.com",
      domain: "vertexhealth.example.com",
      location: "Boston, MA",
      employees: 1200,
    },
  });

  // Contact belonging to multiple companies (M:N)
  const contact = await prisma.contact.create({
    data: {
      organizationId: org.id,
      ownerId: rep.id,
      firstName: "Claire",
      lastName: "Donovan",
      email: "claire.donovan@northstar-logistics.example.com",
      phone: "+1-415-555-0192",
      title: "VP of Operations",
      companies: {
        create: [
          { companyId: northstar.id, role: "VP of Operations", isPrimary: true },
          { companyId: vertex.id, role: "Advisory Board", isPrimary: false },
        ],
      },
    },
  });

  await prisma.lead.createMany({
    data: [
      {
        organizationId: org.id,
        ownerId: rep.id,
        firstName: "Liam",
        lastName: "O'Connor",
        email: "liam@bluepeak.example.com",
        companyName: "BluePeak FinTech",
        source: "INBOUND_WEB",
        status: LeadStatus.QUALIFIED,
        priority: LeadPriority.HIGH,
        score: 84,
      },
      {
        organizationId: org.id,
        ownerId: manager.id,
        firstName: "Priya",
        lastName: "Nair",
        email: "priya@solaris-ai.example.com",
        companyName: "Solaris AI",
        source: "PARTNER_REFERRAL",
        status: LeadStatus.NEW,
        priority: LeadPriority.MEDIUM,
        score: 62,
      },
    ],
  });

  const proposalStage = pipeline.stages.find((s) => s.name === "Proposal")!;
  const opp = await prisma.opportunity.create({
    data: {
      organizationId: org.id,
      pipelineId: pipeline.id,
      stageId: proposalStage.id,
      ownerId: rep.id,
      companyId: northstar.id,
      primaryContactId: contact.id,
      title: "Northstar Fleet Automation Suite",
      expectedRevenue: 145000,
      probability: 50,
      expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      teamMembers: {
        create: [
          { userId: rep.id, role: "LEAD_REP" },
          { userId: manager.id, role: "EXECUTIVE_SPONSOR" },
        ],
      },
    },
  });

  await prisma.activity.create({
    data: {
      organizationId: org.id,
      ownerId: rep.id,
      type: ActivityType.CALL,
      subject: "Discovery call with Claire Donovan",
      description: "Reviewed fleet telemetry requirements and timeline.",
      completed: true,
      companyId: northstar.id,
      contactId: contact.id,
      opportunityId: opp.id,
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      assigneeId: rep.id,
      title: "Send revised security questionnaire",
      priority: LeadPriority.HIGH,
      status: TaskStatus.TODO,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      opportunityId: opp.id,
    },
  });

  console.log(`Seeded organization ${org.name} and team ${team.name} (admin: ${admin.email})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
