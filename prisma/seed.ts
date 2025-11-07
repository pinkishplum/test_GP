import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedRegistrations() {
  const registrations = [
    { name: "ارسنت ويونغ", crn: "CR90123", phone: "+966552996001" },
    { name: "Company 2", crn: "CR90124", phone: "+966553334444" },
    { name: "Company 3", crn: "CR90125", phone: "+966545556666" },
    { name: "Company 4", crn: "CR90128", phone: "+966545556612" },
    { name: "Company 5", crn: "CR90129", phone: "+966594428924" },
  ];

  for (const registration of registrations) {
    await prisma.registration.upsert({
      where: { commercialRegistrationNumber: registration.crn },
      update: {
        name: registration.name,
        phoneNumber: registration.phone,
      },
      create: {
        name: registration.name,
        commercialRegistrationNumber: registration.crn,
        phoneNumber: registration.phone,
      },
    });
  }
}

async function seedStatuses() {
  const statuses = [
    { id: 1, name: "OPEN" },
    { id: 2, name: "AWARDING" },
    { id: 3, name: "FINISHED" },
    { id: 4, name: "NO_RESPONSE" },
  ];

  for (const status of statuses) {
    await prisma.status.upsert({
      where: { id: status.id },
      update: { name: status.name },
      create: {
        id: status.id,
        name: status.name,
      },
    });
  }
}

async function seedDomains() {
  // We need to track sub-domain IDs globally to ensure they are all unique
  let subDomainCounter = 1;

  const domainData = [
    {
      id: 1,
      name: "الاستشارات",
      subDomains: [
        "الاستشارات الإدارية",
        "الاستشارات الاستراتيجية",
        "استشارات تطوير الأعمال",
        "الاستشارات التقنية",
        "الاستشارات في الموارد البشرية",
        "الاستشارات التسويقية",
        "استشارات العمليات وسلاسل الإمداد",
        "الاستشارات المالية",
        "استشارات المخاطر والامتثال",
        "الاستشارات القانونية والتنظيمية",
        "استشارات الاستدامة والمسؤولية الاجتماعية",
      ],
    },
    {
      id: 2,
      name: "تقنية المعلومات والبرمجيات",
      subDomains: [
        "تطوير البرمجيات",
        "تطوير المواقع والتصميم",
        "تطوير تطبيقات الجوال",
        "البنية التحتية والشبكات",
        "خدمات السحابة (Cloud)",
        "الأمن السيبراني",
        "تحليلات البيانات والذكاء الاصطناعي",
        "البلوكتشين والحلول الرقمية",
        "الدعم الفني وإدارة الأنظمة",
      ],
    },
    {
      id: 3,
      name: "الإنشاءات والتشييد",
      subDomains: [
        "المقاولات العامة",
        "الإنشاءات السكنية",
        "الإنشاءات التجارية",
        "مشاريع البنية التحتية (طرق، جسور، مطارات، سكك حديد)",
        "الترميم وإعادة التأهيل",
        "التطوير العقاري",
        "إدارة الأملاك والمرافق",
        "التصميم المعطري والتخطيط العمراني",
        "إدارة المشاريع الإنشائية",
      ],
    },
    {
      id: 4,
      name: "الصحة والعلوم الحيوية",
      subDomains: [
        "الخدمات الصحية وإدارة المستشفيات",
        "المعدات والأجهزة الطبية",
        "الأدوية",
        "التكنولوجيا الحيوية (Biotech)",
        "الصحة الرقمية / HealthTech",
        "الأبحاث السريرية",
        "الاستشارات الصحية",
      ],
    },
    {
      id: 5,
      name: "التعليم والتدريب",
      subDomains: [
        "الخدمات الأكاديمية",
        "التدريب المهني والتقني",
        "التعليم الإلكتروني (EdTech)",
        "التدريب المؤسسي",
        "التدريب على اللغات",
        "الشهادات المهنية",
      ],
    },
    {
      id: 6,
      name: "التسويق والإعلام والإبداع",
      subDomains: [
        "استراتيجيات التسويق",
        "الإعلان (رقمي، مطبوع، تلفزيوني، إذاعي)",
        "الهوية والعلامة التجارية",
        "أبحاث السوق",
        "العلاقات العامة (PR)",
        "إدارة وسائل التواصل الاجتماعي",
        "التصميم الجرافيكي",
        "صناعة المحتوى (كتابة، تدوين)",
        "إنتاج الفيديو والتصوير",
        "الرسوم المتحركة والجرافيك المتحرك",
      ],
    },
    {
      id: 7,
      name: "الخدمات القانونية والمالية",
      subDomains: [
        "الاستشارات القانونية",
        "المحاماة والقوانين التجارية",
        "الضرائب والاستشارات الضريبية",
        "المحاسبة والتدقيق",
        "الاستشارات الاستثمارية",
        "التأمين وإدارة المخاطر",
        "البنوك والخدمات المالية",
        "حلول التكنولوجيا المالية (FinTech)",
      ],
    },
    {
      id: 8,
      name: "الموارد البشرية",
      subDomains: [
        "التوظيف والاستقدام",
        "الرواتب والمزايا",
        "التدريب والتطوير",
        "التعهيد (Outsourcing)",
        "التطوير التنظيمي",
        "علاقات العمل",
      ],
    },
    {
      id: 9,
      name: "اللوجستيات وسلاسل الإمداد",
      subDomains: [
        "خدمات النقل",
        "التخزين وإدارة المستودعات",
        "الشحن والنقل البحري/الجوي",
        "الاستيراد والتصدير",
        "المشتريات والتوريد",
        "إدارة سلاسل الإمداد",
      ],
    },
    {
      id: 10,
      name: "الطاقة والبيئة",
      subDomains: [
        "الطاقة المتجددة (شمسية، رياح، مياه)",
        "النفط والغاز",
        "المرافق والطاقة الكهربائية",
        "إدارة النفايات",
        "الاستشارات البيئية",
        "خدمات الاستدامة",
      ],
    },
    {
      id: 11,
      name: "التجزئة والتجارة الإلكترونية",
      subDomains: [
        "البيع بالجملة والتوزيع",
        "التجارة الإلكترونية والمنصات الرقمية",
        "أنظمة نقاط البيع (POS)",
        "برامج ولاء العملاء",
        "إدارة سلاسل الإمداد للتجزئة",
      ],
    },
    {
      id: 12,
      name: "الضيافة والسياحة",
      subDomains: [
        "الفنادق والمنتجعات",
        "وكالات السفر والسياحة",
        "إدارة الفعاليات والمؤتمرات",
        "المطاعم وخدمات الأغذية",
        "خدمات التموين (Catering)",
        "الترويج السياحي",
      ],
    },
    {
      id: 13,
      name: "الزراعة والأغذية",
      subDomains: [
        "الزراعة والمحاصيل",
        "الثروة الحيوانية والألبان",
        "التصنيع الغذائي",
        "الحلول الزراعية التقنية (AgriTech)",
        "استشارات زراعية",
        "التوزيع والإمداد الغذائي",
      ],
    },
    {
      id: 14,
      name: "الاتصالات",
      subDomains: [
        "خدمات الإنترنت",
        "خدمات شبكات الهاتف المحمول",
        "البنية التحتية للاتصالات",
        "الاتصالات عبر الأقمار الصناعية",
        "حلول الاتصال الصوتي (VoIP)",
        "أمن الشبكات",
      ],
    },
  ];

  for (const domain of domainData) {
    // Upsert the domain (writes to 'domains' table)
    await prisma.domain.upsert({
      where: { id: domain.id },
      update: { name: domain.name },
      create: {
        id: domain.id,
        name: domain.name,
      },
    });

    // Loop through its sub-domains
    for (const subDomainName of domain.subDomains) {
      const subDomainId = subDomainCounter++; // Get and increment the global ID

      // Upsert the sub-domain (writes to 'sub_domains' table)
      await prisma.subDomain.upsert({
        where: { id: subDomainId },
        update: {
          name: subDomainName,
          domainId: domain.id, // Links to the domain
        },
        create: {
          id: subDomainId,
          name: subDomainName,
          domainId: domain.id, // Links to the domain
        },
      });
    }
  }
}

async function seedLicenses() {
  const licenses = [
    // Your Existing Licenses
    {
      id: 1,
      code: "INV",
      nameAr: "رخصة الاستثمار الأجنبي",
      nameEn: "Foreign Investment License",
      category: "general",
      descriptionAr: "رخصة مطلوبة للاستثمار الأجنبي في المملكة",
      descriptionEn: "License required for foreign investment in Saudi Arabia",
    },
    {
      id: 2,
      code: "CR",
      nameAr: "السجل التجاري",
      nameEn: "Commercial Registration",
      category: "general",
      descriptionAr: "السجل التجاري الأساسي لممارسة النشاط التجاري",
      descriptionEn: "Basic commercial registration for business activities",
    },
    {
      id: 3,
      code: "VAT",
      nameAr: "شهادة التسجيل الضريبي",
      nameEn: "VAT Registration Certificate",
      category: "general",
      descriptionAr: "شهادة تسجيل ضريبة القيمة المضافة (ZATCA)",
      descriptionEn: "Value Added Tax registration certificate (ZATCA)",
    },

    // --- New Licenses ---

    // General / Operational
    {
      id: 4,
      code: "GOSI",
      nameAr: "شهادة التأمينات الاجتماعية",
      nameEn: "GOSI Certificate",
      category: "general",
      descriptionAr: "شهادة تسجيل في المؤسسة العامة للتأمينات الاجتماعية",
      descriptionEn: "Registration with the General Organization for Social Insurance",
    },
    {
      id: 5,
      code: "CHAMBER",
      nameAr: "عضوية الغرفة التجارية",
      nameEn: "Chamber of Commerce Membership",
      category: "general",
      descriptionAr: "عضوية سارية في الغرفة التجارية المحلية",
      descriptionEn: "Active membership in the local Chamber of Commerce",
    },
    {
      id: 6,
      code: "BALADI",
      nameAr: "رخصة بلدية",
      nameEn: "Municipal License",
      category: "operational",
      descriptionAr: "رخصة تشغيل مقر العمل من منصة بلدي",
      descriptionEn: "Business premise license from the Baladi platform",
    },
    {
      id: 7,
      code: "SCD",
      nameAr: "شهادة الدفاع المدني",
      nameEn: "Civil Defense Certificate",
      category: "operational",
      descriptionAr: "شهادة سلامة من الدفاع المدني للمقر",
      descriptionEn: "Safety certificate for the business premise from Civil Defense",
    },
    {
      id: 8,
      code: "NADR",
      nameAr: "العنوان الوطني",
      nameEn: "National Address",
      category: "general",
      descriptionAr: "تسجيل العنوان الوطني للشركة",
      descriptionEn: "Company registration with the National Address system",
    },
    {
      id: 9,
      code: "ECOM",
      nameAr: "رخصة تجارة إلكترونية",
      nameEn: "E-Commerce License",
      category: "general",
      descriptionAr: "رخصة لممارسة أنشطة التجارة الإلكترونية",
      descriptionEn: "License for conducting e-commerce activities",
    },
    {
      id: 10,
      code: "QIWA",
      nameAr: "منصة قوى",
      nameEn: "Qiwa Platform",
      category: "general",
      descriptionAr: "التسجيل في منصة قوى لإدارة خدمات العمل",
      descriptionEn: "Registration on Qiwa platform for labor services management",
    },

    // MISA (Investment)
    {
      id: 11,
      code: "MISA-SVC",
      nameAr: "رخصة استثمار (خدمات)",
      nameEn: "MISA Service License",
      category: "misa",
      descriptionAr: "رخصة من وزارة الاستثمار لمزاولة الأنشطة الخدمية",
      descriptionEn: "MISA license for practicing service activities",
    },
    {
      id: 12,
      code: "MISA-IND",
      nameAr: "رخصة استثمار (صناعي)",
      nameEn: "MISA Industrial License",
      category: "misa",
      descriptionAr: "رخصة من وزارة الاستثمار لمزاولة الأنشطة الصناعية",
      descriptionEn: "MISA license for practicing industrial activities",
    },
    {
      id: 13,
      code: "MISA-RE",
      nameAr: "رخصة استثمار (عقاري)",
      nameEn: "MISA Real Estate License",
      category: "misa",
      descriptionAr: "رخصة من وزارة الاستثمار للأنشطة العقارية",
      descriptionEn: "MISA license for real estate activities",
    },
    {
      id: 14,
      code: "MISA-ENT",
      nameAr: "رخصة ريادة أعمال",
      nameEn: "MISA Entrepreneurial License",
      category: "misa",
      descriptionAr: "رخصة استثمار لرواد الأعمال والشركات الناشئة",
      descriptionEn: "Investment license for entrepreneurs and startups",
    },
    {
      id: 15,
      code: "MISA-RHQ",
      nameAr: "رخصة مقر إقليمي",
      nameEn: "MISA Regional HQ License",
      category: "misa",
      descriptionAr: "رخصة لإنشاء مقر إقليمي لشركة عالمية",
      descriptionEn: "License to establish a Regional Headquarters for a multinational company",
    },

    // Sector-Specific
    {
      id: 16,
      code: "SFDA-FW",
      nameAr: "رخصة مستودع أغذية",
      nameEn: "SFDA Food Warehouse License",
      category: "sector-specific",
      descriptionAr: "رخصة من هيئة الغذاء والدواء لتخزين المواد الغذائية",
      descriptionEn: "SFDA license for food storage warehouse",
    },
    {
      id: 17,
      code: "SFDA-DI",
      nameAr: "رخصة مستورد أدوية",
      nameEn: "SFDA Drug Importer License",
      category: "sector-specific",
      descriptionAr: "رخصة من هيئة الغذاء والدواء لاستيراد الأدوية",
      descriptionEn: "SFDA license for importing drugs",
    },
    {
      id: 18,
      code: "SFDA-MDD",
      nameAr: "رخصة موزع أجهزة طبية",
      nameEn: "SFDA Medical Device Distributor",
      category: "sector-specific",
      descriptionAr: "رخصة من هيئة الغذاء والدواء لتوزيع الأجهزة الطبية",
      descriptionEn: "SFDA license for distributing medical devices",
    },
    {
      id: 19,
      code: "CITC-CSP",
      nameAr: "رخصة CITC (تسجيل CSP)",
      nameEn: "CITC CSP Registration",
      category: "sector-specific",
      descriptionAr: "تسجيل مزود خدمات اتصالات من هيئة الاتصالات",
      descriptionEn: "Registration as a Communications Service Provider with CITC",
    },
    {
      id: 20,
      code: "MOMRA-CON",
      nameAr: "رخصة مقاولات",
      nameEn: "Contracting License",
      category: "sector-specific",
      descriptionAr: "رخصة من وزارة الشؤون البلدية والقروية (تصنيف المقاولين)",
      descriptionEn: "License from MOMRA (Contractor Classification)",
    },
    {
      id: 21,
      code: "SCE-ENG",
      nameAr: "رخصة مكتب هندسي",
      nameEn: "Engineering Office License",
      category: "sector-specific",
      descriptionAr: "ترخيص مزاولة مهنة الهندسة من الهيئة السعودية للمهندسين",
      descriptionEn: "License to practice engineering from the Saudi Council of Engineers",
    },
    {
      id: 22,
      code: "MOT-HOTEL",
      nameAr: "رخصة تشغيل فندق",
      nameEn: "Hotel Operation License",
      category: "sector-specific",
      descriptionAr: "رخصة من وزارة السياحة لتشغيل مرفق ضيافة",
      descriptionEn: "License from the Ministry of Tourism to operate a hospitality facility",
    },
    {
      id: 23,
      code: "MOT-TA",
      nameAr: "رخصة وكالة سفر وسياحة",
      nameEn: "Travel & Tourism Agency License",
      category: "sector-specific",
      descriptionAr: "رخصة من وزارة السياحة كوكالة سفر وسياحة",
      descriptionEn: "License from the Ministry of Tourism as a travel and tourism agency",
    },
    {
      id: 24,
      code: "GCAM-AV",
      nameAr: "رخصة إعلام مرئي ومسموع",
      nameEn: "Audio-Visual Media License",
      category: "sector-specific",
      descriptionAr: "رخصة من الهيئة العامة للإعلام المرئي والمسموع",
      descriptionEn: "License from the General Commission for Audio-Visual Media (GCAM)",
    },
    {
      id: 25,
      code: "MOE-EDU",
      nameAr: "رخصة مؤسسة تعليمية",
      nameEn: "Educational Institution License",
      category: "sector-specific",
      descriptionAr: "رخصة من وزارة التعليم لتقديم خدمات تعليمية أو تدريبية",
      descriptionEn: "License from the Ministry of Education for educational or training services",
    },
    {
      id: 26,
      code: "TGA-LAND",
      nameAr: "رخصة نقل بري",
      nameEn: "Land Transport License",
      category: "sector-specific",
      descriptionAr: "رخصة من هيئة النقل العام لمزاولة أنشطة النقل البري",
      descriptionEn: "License from the Transport General Authority (TGA) for land transport activities",
    },
    {
      id: 27,
      code: "MEWA-AGRI",
      nameAr: "رخصة زراعية",
      nameEn: "Agricultural License",
      category: "sector-specific",
      descriptionAr: "رخصة من وزارة البيئة والمياه والزراعة",
      descriptionEn: "License from the Ministry of Environment, Water and Agriculture",
    },
    {
      id: 28,
      code: "MODON",
      nameAr: "رخصة صناعية (مدن)",
      nameEn: "Industrial License (MODON)",
      category: "sector-specific",
      descriptionAr: "رخصة تشغيل مصنع في مدينة صناعية (مدن)",
      descriptionEn: "License to operate a factory in an industrial city (MODON)",
    },
    {
      id: 29,
      code: "HCIS",
      nameAr: "رخصة أمنية (HCIS)",
      nameEn: "Security License (HCIS)",
      category: "operational",
      descriptionAr: "موافقة الهيئة العليا للأمن الصناعي للمنشآت الحيوية",
      descriptionEn: "Approval from the High Commission for Industrial Security",
    },
    {
      id: 30,
      code: "SABER",
      nameAr: "شهادة مطابقة (سابر)",
      nameEn: "SABER Certificate of Conformity",
      category: "operational",
      descriptionAr: "شهادة مطابقة المنتجات عبر منصة سابر",
      descriptionEn: "Product conformity certificate via the SABER platform",
    },
    {
      id: 31,
      code: "REGA-DEV",
      nameAr: "رخصة مطور عقاري",
      nameEn: "Real Estate Developer License",
      category: "sector-specific",
      descriptionAr: "رخصة من الهيئة العامة للعقار لمشاريع التطوير العقاري",
      descriptionEn: "License from the Real Estate General Authority (REGA) for development projects",
    },
  ];

  for (const license of licenses) {
    await prisma.license.upsert({
      where: { id: license.id },
      update: {
        code: license.code,
        name: license.nameEn,
        nameAr: license.nameAr,
        nameEn: license.nameEn,
        category: license.category,
        descriptionAr: license.descriptionAr,
        descriptionEn: license.descriptionEn,
      },
      create: {
        id: license.id,
        code: license.code,
        name: license.nameEn,
        nameAr: license.nameAr,
        nameEn: license.nameEn,
        category: license.category,
        descriptionAr: license.descriptionAr,
        descriptionEn: license.descriptionEn,
      },
    });
  }
}
// Seed Certificates
async function seedCertificates() {
  const certificates = [
    // Your Existing Certificates
    { id: 1, name: "ISO 9001" }, // Quality Management
    { id: 2, name: "ISO 27001" }, // Information Security
    { id: 3, name: "ISO 14001" }, // Environmental Management

    // --- New Certificates ---

    // More ISO Standards
    { id: 4, name: "ISO 45001" }, // Occupational Health & Safety
    { id: 5, name: "ISO 22000" }, // Food Safety Management
    { id: 6, name: "ISO 13485" }, // Medical Devices
    { id: 7, name: "ISO 50001" }, // Energy Management
    { id: 8, name: "ISO 22301" }, // Business Continuity
    { id: 9, name: "ISO 31000" }, // Risk Management
    { id: 10, name: "ISO 20000" }, // IT Service Management
    { id: 11, name: "ISO 26000" }, // Social Responsibility

    // Project Management
    { id: 12, name: "PMP (Project Management Professional)" },
    { id: 13, name: "PRINCE2 Practitioner" },
    { id: 14, name: "PMI-ACP (Agile Certified Practitioner)" },
    { id: 15, name: "CAPM (Certified Associate in Project Management)" },
    { id: 16, name: "CSM (Certified ScrumMaster)" },
    { id: 17, name: "PgMP (Program Management Professional)" },

    // IT & Cybersecurity
    { id: 18, name: "ITIL 4 Foundation" },
    { id: 19, name: "CISSP (Certified Information Systems Security Professional)" },
    { id: 20, name: "CISM (Certified Information Security Manager)" },
    { id: 21, name: "CEH (Certified Ethical Hacker)" },
    { id: 22, name: "CompTIA Security+" },
    { id: 23, name: "CCNA (Cisco Certified Network Associate)" },
    
    // Cloud Certifications
    { id: 24, name: "AWS Certified Solutions Architect - Professional" },
    { id: 25, name: "Microsoft Certified: Azure Solutions Architect Expert" },
    { id: 26, name: "Google Professional Cloud Architect" },

    // Business Analysis & Process Improvement
    { id: 27, name: "CBAP (Certified Business Analysis Professional)" },
    { id: 28, name: "PMI-PBA (Professional in Business Analysis)" },
    { id: 29, name: "Six Sigma Green Belt" },
    { id: 30, name: "Six Sigma Black Belt" },
    { id: 31, name: "CMMI Level 3" },
    { id: 32, name: "CMMI Level 5" },
    
    // Industry-Specific
    { id: 33, name: "HACCP (Hazard Analysis Critical Control Points)" },
    { id: 34, name: "LEED AP (Leadership in Energy and Environmental Design)" },
    { id: 35, name: "API Q1 (American Petroleum Institute)" },
    { id: 36, name: "SOC 2 Type II" },
  ];

  for (const certificate of certificates) {
    await prisma.certificate.upsert({
      where: { id: certificate.id },
      update: { name: certificate.name },
      create: certificate,
    });
  }
}

async function seedRegionsAndCities() {
  const regions = [
    "الرياض",
    "مكة المكرمة",
    "المدينة المنورة",
    "القصيم",
    "الشرقية",
    "عسير",
    "تبوك",
    "حائل",
    "الحدود الشمالية",
    "جازان",
    "نجران",
    "الباحة",
    "الجوف",
  ];

  for (let index = 0; index < regions.length; index++) {
    const name = regions[index];
    const id = index + 1;
    await prisma.region.upsert({
      where: { id },
      update: { name },
      create: { id, name },
    });
  }

  const regionCities: Record<number, string[]> = {
    1: ["الرياض", "الخرج", "الدوادمي", "المجمعة", "الزلفي", "شقراء", "وادي الدواسر", "عفيف", "حوطة بني تميم", "الأفلاج", "السليل", "الغاط"],
    2: ["مكة المكرمة", "جدة", "الطائف", "رابغ", "القنفذة", "الليث", "خليص", "الكامل", "تربة", "رنية", "الخرمة"],
    3: ["المدينة المنورة", "ينبع", "العلا", "الحناكية", "خيبر", "مهد الذهب", "بدر"],
    4: ["بريدة", "عنيزة", "الرس", "المذنب", "البكيرية", "البدائع", "رياض الخبراء", "عيون الجواء", "الأسياح"],
    5: ["الدمام", "الخبر", "الظهران", "الجبيل", "الأحساء", "الهفوف", "القطيف", "رأس تنورة", "بقيق", "النعيرية", "الخفجي", "حفر الباطن", "قرية العليا"],
    6: ["أبها", "خميس مشيط", "بيشة", "النماص", "محايل عسير", "ظهران الجنوب", "رجال ألمع", "سراة عبيدة", "تثليث"],
    7: ["تبوك", "الوجه", "ضباء", "أملج", "تيماء", "حقل"],
    8: ["حائل", "بقعاء", "الشنان", "الغزالة"],
    9: ["عرعر", "رفحاء", "طريف"],
    10: ["جازان", "صبيا", "أبو عريش", "صامطة", "بيش", "الدرب", "العارضة", "العيدابي", "فيفاء", "الحرث"],
    11: ["نجران", "شرورة", "حبونا", "بدر الجنوب", "يدمه"],
    12: ["الباحة", "بلجرشي", "المخواة", "قلوة", "العقيق", "المندق", "بني حسن"],
    13: ["سكاكا", "دومة الجندل", "القريات", "طبرجل"],
  };

  for (const [regionIdString, cities] of Object.entries(regionCities)) {
    const regionId = Number(regionIdString);
    for (const city of cities) {
      await prisma.city.upsert({
        where: {
          regionId_name: {
            regionId,
            name: city,
          },
        },
        update: { name: city, regionId },
        create: { name: city, regionId },
      });
    }
  }
}


async function main() {
  console.log("🌱 Seeding database using Prisma...");
  await seedStatuses();
  await seedDomains(); // This will run the updated function
  await seedLicenses();
  await seedCertificates();
  await seedRegionsAndCities();
  await seedRegistrations();
  console.log("✅ Seeding complete.");
}

main()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });