ALTER TABLE "ContractorProject" ADD COLUMN "sections" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "Project"
SET "code" = 'МР-1562',
    "name" = 'Гостиница, Кемерово',
    "city" = 'Кемерово',
    "country" = 'Россия'
WHERE "id" = (
    SELECT "id" FROM "Project" ORDER BY "createdAt" ASC LIMIT 1
);

UPDATE "Project"
SET "code" = 'МР-1351',
    "name" = 'Вилла',
    "city" = NULL,
    "country" = NULL
WHERE "id" = (
    SELECT "id" FROM "Project" ORDER BY "createdAt" ASC OFFSET 1 LIMIT 1
);
