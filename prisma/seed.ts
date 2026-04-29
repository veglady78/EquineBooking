import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create owner account
  const ownerPasswordHash = await bcrypt.hash("Admin1234!", 12);
  const owner = await prisma.user.upsert({
    where: { email: "owner@sherrifs.co.uk" },
    update: {},
    create: {
      email: "owner@sherrifs.co.uk",
      hashedPassword: ownerPasswordHash,
      name: "Stable Owner",
      role: "OWNER",
      riderLevel: "PROFESSIONAL",
      emailVerified: new Date(),
    },
  });
  console.log(`✅ Owner: ${owner.email}`);

  // Create admin
  const adminPasswordHash = await bcrypt.hash("Admin1234!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sherrifs.co.uk" },
    update: {},
    create: {
      email: "admin@sherrifs.co.uk",
      hashedPassword: adminPasswordHash,
      name: "Admin User",
      role: "ADMIN",
      riderLevel: "PROFESSIONAL",
      emailVerified: new Date(),
    },
  });
  console.log(`✅ Admin: ${admin.email}`);

  // Create instructor
  const instructorPasswordHash = await bcrypt.hash("Instructor1!", 12);
  const instructorUser = await prisma.user.upsert({
    where: { email: "sarah@sherrifs.co.uk" },
    update: {},
    create: {
      email: "sarah@sherrifs.co.uk",
      hashedPassword: instructorPasswordHash,
      name: "Sarah Connelly",
      role: "INSTRUCTOR",
      riderLevel: "PROFESSIONAL",
      emailVerified: new Date(),
    },
  });

  const instructor = await prisma.instructor.upsert({
    where: { userId: instructorUser.id },
    update: {},
    create: {
      userId: instructorUser.id,
      bio: "BHS qualified instructor with 10 years experience teaching riders of all abilities.",
      qualifications: ["BHS Stage 4 Teaching", "Pony Club A Test"],
      specialisms: ["jumping", "dressage", "beginner tuition"],
      isActive: true,
    },
  });
  console.log(`✅ Instructor: ${instructorUser.name}`);

  // Create test member
  const memberPasswordHash = await bcrypt.hash("Member1234!", 12);
  const memberUser = await prisma.user.upsert({
    where: { email: "member@example.com" },
    update: {},
    create: {
      email: "member@example.com",
      hashedPassword: memberPasswordHash,
      name: "Test Member",
      role: "MEMBER",
      riderLevel: "BEGINNER",
      emailVerified: new Date(),
    },
  });

  const member = await prisma.member.upsert({
    where: { userId: memberUser.id },
    update: {},
    create: { userId: memberUser.id },
  });

  await prisma.notificationPreference.upsert({
    where: { userId: memberUser.id },
    update: {},
    create: { userId: memberUser.id },
  });
  console.log(`✅ Member: ${memberUser.email}`);

  // Create horses
  const horses = await Promise.all([
    prisma.horse.upsert({
      where: { id: "horse-001" },
      update: {},
      create: {
        id: "horse-001",
        name: "Bramble",
        breed: "Welsh Section D",
        colour: "Bay",
        heightCm: 147,
        suitableFor: ["BEGINNER", "NOVICE"],
        maxRiderWeightKg: 70,
        description: "A gentle and patient mare, perfect for beginners and young riders.",
        isActive: true,
      },
    }),
    prisma.horse.upsert({
      where: { id: "horse-002" },
      update: {},
      create: {
        id: "horse-002",
        name: "Thunder",
        breed: "Irish Sport Horse",
        colour: "Chestnut",
        heightCm: 168,
        suitableFor: ["INTERMEDIATE", "ADVANCED"],
        maxRiderWeightKg: 90,
        description: "An athletic horse with excellent jumping ability.",
        isActive: true,
      },
    }),
    prisma.horse.upsert({
      where: { id: "horse-003" },
      update: {},
      create: {
        id: "horse-003",
        name: "Misty",
        breed: "Connemara",
        colour: "Grey",
        heightCm: 153,
        suitableFor: ["NOVICE", "INTERMEDIATE"],
        maxRiderWeightKg: 80,
        description: "A versatile mare suitable for flatwork and light jumping.",
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${horses.length} horses created`);

  // Create lesson types
  const lessonTypes = await Promise.all([
    prisma.lessonType.upsert({
      where: { id: "lt-group-60" },
      update: {},
      create: {
        id: "lt-group-60",
        name: "Group Lesson (60 min)",
        description: "Small group lessons with up to 4 riders of similar ability.",
        durationMinutes: 60,
        maxRiders: 4,
        minRiders: 2,
        priceInPence: 3500, // £35
        allowedLevels: ["BEGINNER", "NOVICE", "INTERMEDIATE"],
        lessonCategory: "GROUP",
        isActive: true,
      },
    }),
    prisma.lessonType.upsert({
      where: { id: "lt-private-60" },
      update: {},
      create: {
        id: "lt-private-60",
        name: "Private Lesson (60 min)",
        description: "One-to-one lesson tailored entirely to your goals.",
        durationMinutes: 60,
        maxRiders: 1,
        minRiders: 1,
        priceInPence: 5500, // £55
        allowedLevels: ["BEGINNER", "NOVICE", "INTERMEDIATE", "ADVANCED"],
        lessonCategory: "PRIVATE",
        isActive: true,
      },
    }),
    prisma.lessonType.upsert({
      where: { id: "lt-jumping-60" },
      update: {},
      create: {
        id: "lt-jumping-60",
        name: "Jumping Lesson (60 min)",
        description: "Develop your jumping technique with expert coaching.",
        durationMinutes: 60,
        maxRiders: 3,
        minRiders: 1,
        priceInPence: 4500, // £45
        allowedLevels: ["INTERMEDIATE", "ADVANCED"],
        lessonCategory: "JUMPING",
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${lessonTypes.length} lesson types created`);

  // Create some lesson slots for the next 7 days
  const now = new Date();
  const slots = [];

  for (let i = 1; i <= 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    date.setHours(10, 0, 0, 0);

    const endDate = new Date(date.getTime() + 60 * 60 * 1000);

    slots.push(
      await prisma.lessonSlot.create({
        data: {
          lessonTypeId: "lt-group-60",
          instructorId: instructor.id,
          startDateTime: date,
          endDateTime: endDate,
          maxRiders: 4,
          priceInPence: 3500,
          status: "SCHEDULED",
          horseAssignments: {
            create: [
              { horseId: "horse-001" },
              { horseId: "horse-003" },
            ],
          },
        },
      })
    );

    // Add an afternoon private slot every other day
    if (i % 2 === 0) {
      const afternoon = new Date(now);
      afternoon.setDate(afternoon.getDate() + i);
      afternoon.setHours(14, 0, 0, 0);
      const afternoonEnd = new Date(afternoon.getTime() + 60 * 60 * 1000);

      slots.push(
        await prisma.lessonSlot.create({
          data: {
            lessonTypeId: "lt-private-60",
            instructorId: instructor.id,
            startDateTime: afternoon,
            endDateTime: afternoonEnd,
            maxRiders: 1,
            priceInPence: 5500,
            status: "SCHEDULED",
            horseAssignments: {
              create: [{ horseId: "horse-002" }],
            },
          },
        })
      );
    }
  }
  console.log(`✅ ${slots.length} lesson slots created`);

  // Create lesson packages
  await prisma.lessonPackage.upsert({
    where: { id: "pkg-5-group" },
    update: {},
    create: {
      id: "pkg-5-group",
      name: "Block of 5 Group Lessons",
      description: "Buy 5 group lessons and save £15. Use them anytime in 12 months.",
      lessonCount: 5,
      priceInPence: 16000, // £160 (save £15 vs individual)
      validityDays: 365,
      isActive: true,
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: "pkg-10-group" },
    update: {},
    create: {
      id: "pkg-10-group",
      name: "Block of 10 Group Lessons",
      description: "Buy 10 group lessons and save £50. Best value!",
      lessonCount: 10,
      priceInPence: 30000, // £300 (save £50)
      validityDays: 365,
      isActive: true,
    },
  });

  await prisma.lessonPackage.upsert({
    where: { id: "pkg-5-private" },
    update: {},
    create: {
      id: "pkg-5-private",
      name: "Block of 5 Private Lessons",
      description: "Buy 5 private lessons and save £25.",
      lessonTypeId: "lt-private-60",
      lessonCount: 5,
      priceInPence: 25000, // £250 (save £25)
      validityDays: 365,
      isActive: true,
    },
  });
  console.log("✅ Lesson packages created");

  // Default settings
  const defaultSettings = [
    { key: "cancellation_full_refund_hours", value: "48" },
    { key: "cancellation_partial_refund_hours", value: "24" },
    { key: "cancellation_partial_refund_percent", value: "50" },
    { key: "school_name", value: "Sherrifs Mountain Stables" },
    { key: "school_email", value: "info@sherrifs.co.uk" },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
  console.log("✅ Default settings created");

  // Lorry damage tracker — demo users + fleet
  const transportPasswordHash = await bcrypt.hash("Driver1234!", 12);
  const driver = await prisma.user.upsert({
    where: { email: "driver@transport.example" },
    update: {},
    create: {
      email: "driver@transport.example",
      hashedPassword: transportPasswordHash,
      name: "Dave Driver",
      role: "TRANSPORT_DRIVER",
      emailVerified: new Date(),
    },
  });
  const manager = await prisma.user.upsert({
    where: { email: "manager@transport.example" },
    update: {},
    create: {
      email: "manager@transport.example",
      hashedPassword: await bcrypt.hash("Manager1234!", 12),
      name: "Mandy Manager",
      role: "TRANSPORT_MANAGER",
      emailVerified: new Date(),
    },
  });
  console.log(`✅ Transport driver:  ${driver.email}`);
  console.log(`✅ Transport manager: ${manager.email}`);

  for (const lorry of [
    { registration: "AB12 CDE", fleetNumber: "L-001", make: "DAF", model: "XF 480" },
    { registration: "FG34 HIJ", fleetNumber: "L-002", make: "Volvo", model: "FH 460" },
    { registration: "KL56 MNO", fleetNumber: "L-003", make: "Scania", model: "R 500" },
  ]) {
    await prisma.lorry.upsert({
      where: { registration: lorry.registration },
      update: {},
      create: lorry,
    });
  }
  console.log("✅ Demo lorries created");

  console.log("\n🎉 Seed complete!");
  console.log("\n📋 Login credentials:");
  console.log("   Owner:      owner@sherrifs.co.uk / Admin1234!");
  console.log("   Admin:      admin@sherrifs.co.uk / Admin1234!");
  console.log("   Instructor: sarah@sherrifs.co.uk / Instructor1!");
  console.log("   Member:     member@example.com / Member1234!");
  console.log("   Driver:     driver@transport.example / Driver1234!");
  console.log("   Mgr:        manager@transport.example / Manager1234!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
