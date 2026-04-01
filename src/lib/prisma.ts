import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Initialize Prisma with libSQL driver adapter suitable for Prisma 7
export const prisma = globalForPrisma.prisma ?? (function() {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = "file:./dev.db";
  }
  
  const adapter = new PrismaLibSql({ url: "file:./dev.db" });
  return new PrismaClient({ adapter, log: ["query"] });
})();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
