import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import crypto from "crypto";
import { prisma } from "./prisma.js";
import { logError } from "./services/errorLogger.js";

const app = express();

const port = process.env.PORT || 4000;
const localCorsOrigins = ["http://127.0.0.1:5173", "http://localhost:5173"];

function getConfiguredCorsOrigins() {
  return [process.env.FRONTEND_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const allowedCorsOrigins = [
  ...new Set([...localCorsOrigins, ...getConfiguredCorsOrigins()])
];

function noteVisibilityWhere(userId) {
  return userId
    ? {
        OR: [
          {
            rating: {
              not: null
            }
          },
          {
            authorId: userId
          }
        ]
      }
    : {
        rating: {
          not: null
        }
      };
}

function buildNotesInclude(userId) {
  return {
    where: noteVisibilityWhere(userId),
    include: {
      author: {
        select: {
          id: true,
          name: true,
          role: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  };
}

function buildContractorInclude(userId) {
  return {
    category: true,
    employees: {
      orderBy: [
        {
          lastName: "asc"
        },
        {
          firstName: "asc"
        }
      ]
    },
    projects: {
      include: {
        project: true
      }
    },
    notes: buildNotesInclude(userId),
    _count: {
      select: {
        projects: true,
        notes: true
      }
    }
  };
}

const EDIT_EMAIL_FRAGMENT = "metropolis-group.ru";
const TOKEN_SECRET =
  process.env.AUTH_TOKEN_SECRET || process.env.SESSION_SECRET || "dev-secret-change-me";

function cleanString(value) {
  if (typeof value !== "string") {
    return value ?? null;
  }

  const trimmed = value.trim();
  return trimmed || null;
}

function cleanInt(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? null : number;
}

function cleanFloat(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number.parseFloat(value);
  return Number.isNaN(number) ? null : number;
}

function cleanRating(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const rating = Number.parseInt(value, 10);
  return rating >= 1 && rating <= 5 ? rating : null;
}

function cleanTags(value) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function cleanStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => String(item).trim()).filter(Boolean);
}

function isEditableEmail(email) {
  return String(email || "").toLowerCase().includes(EDIT_EMAIL_FRAGMENT);
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    canEdit: isEditableEmail(user.email)
  };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 120000, 64, "sha512")
    .toString("hex");

  return `pbkdf2:${salt}:${hash}`;
}

function verifyPassword(password, passwordHash) {
  const [method, salt, storedHash] = String(passwordHash || "").split(":");

  if (method !== "pbkdf2" || !salt || !storedHash) {
    return false;
  }

  const hash = crypto
    .pbkdf2Sync(password, salt, 120000, 64, "sha512")
    .toString("hex");

  const hashBuffer = Buffer.from(hash, "hex");
  const storedHashBuffer = Buffer.from(storedHash, "hex");

  return (
    hashBuffer.length === storedHashBuffer.length &&
    crypto.timingSafeEqual(hashBuffer, storedHashBuffer)
  );
}

function base64UrlEncode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function base64UrlDecode(value) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

function signToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14
  };
  const body = base64UrlEncode(payload);
  const signature = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(body)
    .digest("base64url");

  return `${body}.${signature}`;
}

function verifyToken(token) {
  const [body, signature] = String(token || "").split(".");

  if (!body || !signature) {
    return null;
  }

  const expectedSignature = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(body)
    .digest("base64url");

  const signatureBuffer = Buffer.from(signature, "base64url");
  const expectedSignatureBuffer = Buffer.from(expectedSignature, "base64url");

  if (
    signatureBuffer.length !== expectedSignatureBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
  ) {
    return null;
  }

  const payload = base64UrlDecode(body);

  if (!payload.exp || payload.exp < Date.now()) {
    return null;
  }

  return payload;
}

function getTokenFromRequest(req) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length);
}

async function authenticate(req, res, next) {
  try {
    const payload = verifyToken(getTokenFromRequest(req));

    if (!payload?.sub) {
      return res.status(401).json({
        message: "Authorization required"
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.sub
      }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

async function authenticateOptional(req, res, next) {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return next();
    }

    const payload = verifyToken(token);

    if (!payload?.sub) {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.sub
      }
    });

    if (user?.isActive) {
      req.user = user;
    }

    return next();
  } catch (error) {
    return next();
  }
}

function requireEditor(req, res, next) {
  if (!req.user || !isEditableEmail(req.user.email)) {
    return res.status(403).json({
      message: "Edit access is available only for metropolis-group.ru accounts"
    });
  }

  next();
}

async function requireWritableUser(req, res, next) {
  return authenticate(req, res, (error) => {
    if (error) {
      return next(error);
    }

    return requireEditor(req, res, next);
  });
}

function buildEmployeeData(body) {
  return {
    lastName: cleanString(body.lastName),
    firstName: cleanString(body.firstName),
    position: cleanString(body.position),
    email: cleanString(body.email),
    phone: cleanString(body.phone),
    extension: cleanString(body.extension),
    mobile: cleanString(body.mobile),
    comment: cleanString(body.comment)
  };
}

async function syncContractorProjectLinks(contractor, body) {
  const projectIds = cleanStringArray(body.projectIds);
  const sections = cleanStringArray(body.sections);

  await prisma.contractorProject.deleteMany({
    where: {
      contractorId: contractor.id,
      projectId: {
        notIn: projectIds
      }
    }
  });

  await Promise.all(
    projectIds.map(async (projectId) => {
      const existingLink = await prisma.contractorProject.findFirst({
        where: {
          contractorId: contractor.id,
          projectId
        }
      });

      if (existingLink) {
        return prisma.contractorProject.update({
          where: {
            id: existingLink.id
          },
          data: {
            role: contractor.type,
            status: "Active",
            sections
          }
        });
      }

      return prisma.contractorProject.create({
        data: {
          contractorId: contractor.id,
          projectId,
          role: contractor.type,
          status: "Active",
          sections
        }
      });
    })
  );
}

async function getDefaultOrganization() {
  const existingOrganization = await prisma.organization.findFirst({
    orderBy: {
      createdAt: "asc"
    }
  });

  if (existingOrganization) {
    return existingOrganization;
  }

  return prisma.organization.create({
    data: {
      name: "Project Company",
      description: "Internal contractor directory"
    }
  });
}

async function resolveCategoryId(organizationId, body) {
  if (body.categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: body.categoryId,
        organizationId
      }
    });

    if (category) {
      return category.id;
    }
  }

  const categoryName = cleanString(body.subcategory || body.categoryName);

  if (!categoryName) {
    return null;
  }

  const category = await prisma.category.findFirst({
    where: {
      organizationId,
      name: categoryName
    }
  });

  if (category) {
    return category.id;
  }

  const createdCategory = await prisma.category.create({
    data: {
      organizationId,
      name: categoryName
    }
  });

  return createdCategory.id;
}

async function buildContractorData(body, organizationId) {
  const categoryId = await resolveCategoryId(organizationId, body);

  const data = {
    categoryId,
    name: cleanString(body.name),
    legalName: cleanString(body.legalName),
    type: cleanString(body.type),
    status: body.status || "ACTIVE",
    city: cleanString(body.city),
    country: cleanString(body.country),
    address: cleanString(body.address),
    inn: cleanString(body.inn),
    generalDirector: cleanString(body.generalDirector),
    sroStatus: cleanString(body.sroStatus),
    website: cleanString(body.website),
    email: cleanString(body.email),
    phone: cleanString(body.phone),
    description: cleanString(body.description),
    foundedYear: cleanInt(body.foundedYear),
    teamSizeMin: cleanInt(body.teamSizeMin),
    teamSizeMax: cleanInt(body.teamSizeMax),
    projectScaleMin: cleanFloat(body.projectScaleMin),
    projectScaleMax: cleanFloat(body.projectScaleMax),
    currency: cleanString(body.currency) || "RUB",
    verified: Boolean(body.verified),
    tags: cleanTags(body.tags)
  };

  if (Object.prototype.hasOwnProperty.call(body, "avatarUrl")) {
    data.avatarUrl = cleanString(body.avatarUrl);
  }

  return data;
}

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedCorsOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "6mb" }));
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    message: "Contractor Directory API"
  });
});

app.get("/health", async (req, res) => {
  const contractorsCount = await prisma.contractor.count();

  res.json({
    status: "ok",
    service: "contractor-directory-api",
    database: "connected",
    contractorsCount,
    timestamp: new Date().toISOString()
  });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = cleanString(email)?.toLowerCase();

  if (!cleanString(name) || !normalizedEmail || !password || password.length < 6) {
    return res.status(400).json({
      message: "Name, email and password with at least 6 characters are required"
    });
  }

  const organization = await getDefaultOrganization();
  const existingUser = await prisma.user.findUnique({
    where: {
      email: normalizedEmail
    }
  });

  if (existingUser) {
    return res.status(409).json({
      message: "User already exists"
    });
  }

  const user = await prisma.user.create({
    data: {
      organizationId: organization.id,
      name: cleanString(name),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: isEditableEmail(normalizedEmail) ? "MANAGER" : "VIEWER"
    }
  });

  res.status(201).json({
    user: serializeUser(user),
    token: signToken(user)
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = cleanString(email)?.toLowerCase();

  if (!normalizedEmail || !password) {
    return res.status(400).json({
      message: "Email and password are required"
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      email: normalizedEmail
    }
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      message: "Invalid email or password"
    });
  }

  res.json({
    user: serializeUser(user),
    token: signToken(user)
  });
});

app.get("/api/auth/me", authenticate, async (req, res) => {
  res.json({
    user: serializeUser(req.user)
  });
});

app.get("/api/categories", async (req, res) => {
  const categories = await prisma.category.findMany({
    include: {
      children: true,
      _count: {
        select: {
          contractors: true
        }
      }
    },
    orderBy: {
      name: "asc"
    }
  });

  res.json({ categories });
});

app.get("/api/contractors", authenticateOptional, async (req, res) => {
  const { search, categoryId, status = "ACTIVE" } = req.query;

  const where = {
    status
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (search) {
    where.OR = [
      {
        name: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        legalName: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        type: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        city: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        country: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        description: {
          contains: search,
          mode: "insensitive"
        }
      },
      {
        category: {
          name: {
            contains: search,
            mode: "insensitive"
          }
        }
      },
      {
        projects: {
          some: {
            project: {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: "insensitive"
                  }
                },
                {
                  code: {
                    contains: search,
                    mode: "insensitive"
                  }
                }
              ]
            }
          }
        }
      },
      {
        notes: {
          some: {
            AND: [
              noteVisibilityWhere(req.user?.id),
              {
                OR: [
                  {
                    text: {
                      contains: search,
                      mode: "insensitive"
                    }
                  },
                  {
                    author: {
                      name: {
                        contains: search,
                        mode: "insensitive"
                      }
                    }
                  }
                ]
              }
            ]
          }
        }
      }
    ];
  }

  const contractors = await prisma.contractor.findMany({
    where,
    include: buildContractorInclude(req.user?.id),
    orderBy: {
      updatedAt: "desc"
    }
  });

  res.json({ contractors });
});

app.get("/api/contractors/:id", authenticateOptional, async (req, res) => {
  const contractor = await prisma.contractor.findUnique({
    where: {
      id: req.params.id
    },
    include: buildContractorInclude(req.user?.id)
  });

  if (!contractor) {
    return res.status(404).json({
      message: "Contractor not found"
    });
  }

res.json({ contractor });
});

app.post("/api/contractors", requireWritableUser, async (req, res) => {
  const organization = await getDefaultOrganization();
  const data = await buildContractorData(req.body, organization.id);

  if (!data.name) {
    return res.status(400).json({
      message: "Contractor name is required"
    });
  }

  const createdContractor = await prisma.contractor.create({
    data: {
      ...data,
      organizationId: organization.id
    }
  });

  await syncContractorProjectLinks(createdContractor, req.body);

  const contractor = await prisma.contractor.findUnique({
    where: {
      id: createdContractor.id
    },
    include: buildContractorInclude(req.user.id)
  });

  res.status(201).json({ contractor });
});

app.patch("/api/contractors/:id", requireWritableUser, async (req, res) => {
  const existingContractor = await prisma.contractor.findUnique({
    where: {
      id: req.params.id
    }
  });

  if (!existingContractor) {
    return res.status(404).json({
      message: "Contractor not found"
    });
  }

  const data = await buildContractorData(
    req.body,
    existingContractor.organizationId
  );

  if (!data.name) {
    return res.status(400).json({
      message: "Contractor name is required"
    });
  }

  const updatedContractor = await prisma.contractor.update({
    where: {
      id: req.params.id
    },
    data
  });

  await syncContractorProjectLinks(updatedContractor, req.body);

  const contractor = await prisma.contractor.findUnique({
    where: {
      id: updatedContractor.id
    },
    include: buildContractorInclude(req.user.id)
  });

  res.json({ contractor });
});

app.delete("/api/contractors/:id", requireWritableUser, async (req, res) => {
  const existingContractor = await prisma.contractor.findUnique({
    where: {
      id: req.params.id
    }
  });

  if (!existingContractor) {
    return res.status(404).json({
      message: "Contractor not found"
    });
  }

  await prisma.contractor.update({
    where: {
      id: req.params.id
    },
    data: {
      status: "ARCHIVED"
    }
  });

  res.json({ success: true });
});

app.patch("/api/contractors/:id/avatar", requireWritableUser, async (req, res) => {
  const avatarUrl = cleanString(req.body.avatarUrl);

  const contractor = await prisma.contractor.update({
    where: {
      id: req.params.id
    },
    data: {
      avatarUrl
    },
    include: buildContractorInclude(req.user.id)
  });

  res.json({ contractor });
});

app.post("/api/contractors/:id/employees", requireWritableUser, async (req, res) => {
  const contractor = await prisma.contractor.findUnique({
    where: {
      id: req.params.id
    }
  });

  if (!contractor) {
    return res.status(404).json({
      message: "Contractor not found"
    });
  }

  const data = buildEmployeeData(req.body);

  if (!data.lastName || !data.firstName) {
    return res.status(400).json({
      message: "Employee first name and last name are required"
    });
  }

  const employee = await prisma.contractorEmployee.create({
    data: {
      ...data,
      organizationId: contractor.organizationId,
      contractorId: contractor.id
    }
  });

  res.status(201).json({ employee });
});

app.patch("/api/contractors/:id/employees/:employeeId", requireWritableUser, async (req, res) => {
  const data = buildEmployeeData(req.body);

  if (!data.lastName || !data.firstName) {
    return res.status(400).json({
      message: "Employee first name and last name are required"
    });
  }

  const result = await prisma.contractorEmployee.updateMany({
    where: {
      id: req.params.employeeId,
      contractorId: req.params.id
    },
    data
  });

  if (result.count === 0) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  const employee = await prisma.contractorEmployee.findUnique({
    where: {
      id: req.params.employeeId
    }
  });

  res.json({ employee });
});

app.delete("/api/contractors/:id/employees/:employeeId", requireWritableUser, async (req, res) => {
  const result = await prisma.contractorEmployee.deleteMany({
    where: {
      id: req.params.employeeId,
      contractorId: req.params.id
    }
  });

  if (result.count === 0) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  res.json({ success: true });
});

app.post("/api/contractors/:id/notes", requireWritableUser, async (req, res) => {
  const text = cleanString(req.body.text);
  const rating = cleanRating(req.body.rating);

  if (!text) {
    return res.status(400).json({
      message: "Note text is required"
    });
  }

  const contractor = await prisma.contractor.findUnique({
    where: {
      id: req.params.id
    }
  });

  if (!contractor) {
    return res.status(404).json({
      message: "Contractor not found"
    });
  }

  const note = await prisma.note.create({
    data: {
      organizationId: contractor.organizationId,
      contractorId: contractor.id,
      authorId: req.user.id,
      text,
      rating
    }
  });

  res.status(201).json({ note });
});

app.patch("/api/contractors/:id/notes/:noteId", requireWritableUser, async (req, res) => {
  const text = cleanString(req.body.text);
  const rating = cleanRating(req.body.rating);

  if (!text) {
    return res.status(400).json({
      message: "Note text is required"
    });
  }

  const note = await prisma.note.findFirst({
    where: {
      id: req.params.noteId,
      contractorId: req.params.id
    }
  });

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  if (note.authorId !== req.user.id) {
    return res.status(403).json({
      message: "Only note author can update this note"
    });
  }

  const updatedNote = await prisma.note.update({
    where: {
      id: note.id
    },
    data: {
      text,
      rating
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          role: true
        }
      }
    }
  });

  res.json({ note: updatedNote });
});

app.delete("/api/contractors/:id/notes/:noteId", requireWritableUser, async (req, res) => {
  const note = await prisma.note.findFirst({
    where: {
      id: req.params.noteId,
      contractorId: req.params.id
    }
  });

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  if (note.authorId !== req.user.id) {
    return res.status(403).json({
      message: "Only note author can delete this note"
    });
  }

  await prisma.note.delete({
    where: {
      id: note.id
    }
  });

  res.json({ success: true });
});

app.get("/api/projects", authenticateOptional, async (req, res) => {
  const projects = await prisma.project.findMany({
    where: {
      code: {
        in: ["МР-1562", "МР-1351"]
      }
    },
    include: {
      contractors: {
        include: {
          contractor: {
            include: {
              category: true,
              notes: buildNotesInclude(req.user?.id)
            }
          }
        }
      }
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  res.json({ projects });
});

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use((error, req, res, next) => {
  logError(error, { req }).catch((loggingError) => {
    console.error("Failed to write error log", loggingError);
  });
  console.error(error);

  res.status(500).json({
    message: "Internal server error"
  });
});

process.on("unhandledRejection", (reason) => {
  const error = reason instanceof Error ? reason : new Error(String(reason));

  logError(error, { source: "unhandledRejection" }).catch((loggingError) => {
    console.error("Failed to write error log", loggingError);
  });
  console.error(error);
});

process.on("uncaughtException", (error) => {
  logError(error, { source: "uncaughtException" })
    .catch((loggingError) => {
      console.error("Failed to write error log", loggingError);
    })
    .finally(() => {
      console.error(error);
      process.exit(1);
    });
});

app.listen(port, () => {
  console.log(`API server started on http://127.0.0.1:${port}`);
});
