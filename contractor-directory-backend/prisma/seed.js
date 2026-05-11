import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.note.deleteMany();
  await prisma.contractorProject.deleteMany();
  await prisma.project.deleteMany();
  await prisma.contractor.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const organization = await prisma.organization.create({
    data: {
      name: "Project Company",
      description: "Внутренняя база подрядчиков проектной компании"
    }
  });

  const admin = await prisma.user.create({
    data: {
      organizationId: organization.id,
      name: "Admin User",
      email: "admin@example.com",
      passwordHash: "temporary-password-hash",
      role: "ADMIN"
    }
  });

  const design = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Дизайн"
    }
  });

  const interiorDesign = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Интерьерный дизайн",
      parentId: design.id
    }
  });

  const materials = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Материалы"
    }
  });

  const manufacturers = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Производители",
      parentId: materials.id
    }
  });

  const construction = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Строительство"
    }
  });

  const generalContractors = await prisma.category.create({
    data: {
      organizationId: organization.id,
      name: "Генеральные подрядчики",
      parentId: construction.id
    }
  });

  const archiform = await prisma.contractor.create({
    data: {
      organizationId: organization.id,
      categoryId: interiorDesign.id,

      name: "ArchiForm Design Studio",
      legalName: "ArchiForm Design Studio LLC",
      type: "Студия интерьерного дизайна",

      city: "New Delhi",
      country: "India",
      website: "https://archiform.in",
      email: "hello@archiform.in",
      phone: "+91 11 4567 8901",

      description:
        "Мультидисциплинарная дизайн-студия, создающая функциональные и устойчивые пространства для коммерческих и частных клиентов.",

      foundedYear: 2012,
      teamSizeMin: 25,
      teamSizeMax: 50,

      projectScaleMin: 1000000,
      projectScaleMax: 50000000,
      currency: "INR",

      verified: true,
      tags: ["Residential", "Commercial", "Hospitality", "Workplace"]
    }
  });

  const nordStone = await prisma.contractor.create({
    data: {
      organizationId: organization.id,
      categoryId: manufacturers.id,

      name: "NordStone Materials",
      legalName: "NordStone Materials LLC",
      type: "Производитель строительных материалов",

      city: "Москва",
      country: "Россия",
      website: "https://nordstone.ru",
      email: "sales@nordstone.ru",
      phone: "+7 495 000 11 22",

      description:
        "Поставщик натурального камня, фасадных систем и плиточных материалов для жилых и коммерческих объектов.",

      foundedYear: 2008,
      teamSizeMin: 100,
      teamSizeMax: 250,

      projectScaleMin: 5000000,
      projectScaleMax: 150000000,
      currency: "RUB",

      verified: true,
      tags: ["Stone", "Facade", "Tiles", "Commercial"]
    }
  });

  const buildPro = await prisma.contractor.create({
    data: {
      organizationId: organization.id,
      categoryId: generalContractors.id,

      name: "BuildPro Contractors",
      legalName: "BuildPro Contractors LLC",
      type: "Генеральный подрядчик",

      city: "Санкт-Петербург",
      country: "Россия",
      website: "https://buildpro.ru",
      email: "office@buildpro.ru",
      phone: "+7 812 555 66 77",

      description:
        "Подрядчик полного цикла для fit-out, инженерных систем и строительных работ в коммерческих помещениях.",

      foundedYear: 2015,
      teamSizeMin: 50,
      teamSizeMax: 100,

      projectScaleMin: 20000000,
      projectScaleMax: 300000000,
      currency: "RUB",

      verified: false,
      tags: ["Construction", "Fit-out", "MEP", "Retail"]
    }
  });

  const project1 = await prisma.project.create({
    data: {
      organizationId: organization.id,
      name: "DLF Corporate Office, Gurugram",
      code: "DLF-2024",
      city: "Gurugram",
      country: "India",
      status: "COMPLETED",
      areaSqm: 3250,
      completedAt: new Date("2024-04-15")
    }
  });

  const project2 = await prisma.project.create({
    data: {
      organizationId: organization.id,
      name: "Business Center Facade, Moscow",
      code: "BCF-2024",
      city: "Москва",
      country: "Россия",
      status: "COMPLETED",
      areaSqm: 8500,
      completedAt: new Date("2024-03-20")
    }
  });

  const project3 = await prisma.project.create({
    data: {
      organizationId: organization.id,
      name: "Retail Store Fit-out, SPb",
      code: "RSF-2024",
      city: "Санкт-Петербург",
      country: "Россия",
      status: "COMPLETED",
      areaSqm: 1400,
      completedAt: new Date("2024-02-10")
    }
  });

  await prisma.contractorProject.create({
    data: {
      contractorId: archiform.id,
      projectId: project1.id,
      role: "Interior Design",
      scope: "Концепция, рабочая документация, авторский надзор",
      status: "Completed",
      budget: 3500000,
      currency: "INR",
      qualityScore: 5,
      deadlineScore: 5,
      communicationScore: 5,
      priceScore: 4,
      comment: "Отличный подход к проектированию и внимание к деталям."
    }
  });

  await prisma.contractorProject.create({
    data: {
      contractorId: nordStone.id,
      projectId: project2.id,
      role: "Facade materials supplier",
      scope: "Поставка фасадных каменных панелей",
      status: "Completed",
      budget: 24000000,
      currency: "RUB",
      qualityScore: 4,
      deadlineScore: 4,
      communicationScore: 4,
      priceScore: 4
    }
  });

  await prisma.contractorProject.create({
    data: {
      contractorId: buildPro.id,
      projectId: project3.id,
      role: "General Contractor",
      scope: "Fit-out, инженерные системы, строительные работы",
      status: "Completed",
      budget: 42000000,
      currency: "RUB",
      qualityScore: 4,
      deadlineScore: 4,
      communicationScore: 3,
      priceScore: 4
    }
  });

  await prisma.note.create({
    data: {
      organizationId: organization.id,
      contractorId: archiform.id,
      authorId: admin.id,
      text:
        "Отличный подход к проектированию и внимание к деталям. Сделали работу в срок."
    }
  });

  await prisma.note.create({
    data: {
      organizationId: organization.id,
      contractorId: archiform.id,
      authorId: admin.id,
      text:
        "Хорошо понимают требования клиента и гибко реагируют на правки."
    }
  });

  await prisma.note.create({
    data: {
      organizationId: organization.id,
      contractorId: buildPro.id,
      authorId: admin.id,
      text:
        "Хорошая мобилизация команды. По исполнительной документации нужен дополнительный контроль."
    }
  });

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
