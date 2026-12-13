-- CreateTable
CREATE TABLE "SavingsTracker" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unitsSaved" REAL NOT NULL DEFAULT 10,
    "monthlyGoal" REAL NOT NULL DEFAULT 30,
    "rate" REAL NOT NULL DEFAULT 7,
    "userId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SavingsTracker_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "SavingsTracker_userId_key" ON "SavingsTracker"("userId");
