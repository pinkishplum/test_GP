import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function addTestData() {
  console.log("🔧 Adding test data for winner modal...");

  try {
    // Create a test supplier if one doesn't exist
    const testSupplier = await prisma.supplier.upsert({
      where: { accountEmail: "testwinner@example.com" },
      update: {},
      create: {
        commercialRegistrationNumber: "TEST123",
        commercialPhoneNumber: "+966501234567",
        domainId: 1, // Technology domain
        cityId: 1, // Riyadh
        accountName: "أحمد محمد السالم",
        accountEmail: "testwinner@example.com",
        accountPhone: "+966501234567",
        companyName: "شركة النجاح للتقنية",
        accountPassword: "password123",
        description: "شركة متخصصة في التطوير التقني",
        industry: "تقنية المعلومات"
      }
    });

    // Create a test buyer if one doesn't exist
    const testBuyer = await prisma.buyer.upsert({
      where: { accountEmail: "testbuyer@example.com" },
      update: {},
      create: {
        commercialRegistrationNumber: "BUYER123",
        commercialPhoneNumber: "+966507654321",
        domainId: 1, // Technology domain
        companyName: "مؤسسة الحكومة الرقمية",
        cityId: 1, // Riyadh
        accountName: "سارة أحمد المطوع",
        accountEmail: "testbuyer@example.com",
        accountPhone: "+966507654321",
        accountPassword: "password123",
        industry: "حكومي",
        description: "مؤسسة حكومية للتحول الرقمي"
      }
    });

    // Create a finished tender with winner
    const testTender = await prisma.tender.create({
      data: {
        buyerId: testBuyer.id,
        referenceNumber: 2024001,
        title: "تطوير نظام إدارة الوثائق الإلكترونية",
        domainId: 1, // Technology
        projectDescription: "مشروع تطوير نظام شامل لإدارة الوثائق الإلكترونية مع واجهات مستخدم متقدمة وأمان عالي",
        cityId: 1, // Riyadh
        submitDeadline: new Date('2024-10-15'),
        quiresDeadline: new Date('2024-10-10'),
        contractTime: "6 شهور",
        evaluationCriteria: "الخبرة التقنية، السعر، الجودة، الدعم الفني",
        expectedBudget: 850000,
        statusId: 3, // FINISHED
        winnerId: testSupplier.id, // Set the winner
        finishedAt: new Date('2024-11-01'),
        tenderCoordinator: "م. محمد الشهري",
        coordinatorEmail: "m.alshehri@gov.sa",
        coordinatorPhone: "+966112345678"
      }
    });

    // Create a winning proposal
    await prisma.proposal.create({
      data: {
        referenceNumber: 2024001,
        proposalPrice: 750000, // Winning price
        companyName: testSupplier.companyName,
        projectDescription: "حل متكامل لإدارة الوثائق مع أحدث التقنيات",
        tenderId: testTender.id,
        supplierId: testSupplier.id
      }
    });

    console.log("✅ Test data created successfully!");
    console.log(`📋 Tender ID: ${testTender.id}`);
    console.log(`🏢 Supplier: ${testSupplier.companyName}`);
    console.log(`💰 Winning Price: ${750000} ريال`);

  } catch (error) {
    console.error("❌ Error creating test data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

addTestData();