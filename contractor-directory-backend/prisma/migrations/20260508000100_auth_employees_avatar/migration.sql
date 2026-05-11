ALTER TABLE "Contractor" ADD COLUMN "avatarUrl" TEXT;

CREATE TABLE "ContractorEmployee" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "contractorId" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "position" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "extension" TEXT,
    "mobile" TEXT,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContractorEmployee_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContractorEmployee_organizationId_idx" ON "ContractorEmployee"("organizationId");
CREATE INDEX "ContractorEmployee_contractorId_idx" ON "ContractorEmployee"("contractorId");

ALTER TABLE "ContractorEmployee" ADD CONSTRAINT "ContractorEmployee_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ContractorEmployee" ADD CONSTRAINT "ContractorEmployee_contractorId_fkey" FOREIGN KEY ("contractorId") REFERENCES "Contractor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
