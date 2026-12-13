
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function testDatabase() {
  try {
    await prisma.$connect();
    console.log("WATT AI DATABASE CONNECTED SUCCESSFULLY!");
  } catch (error) {
    console.error("DATABASE CONNECTION FAILED:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();
