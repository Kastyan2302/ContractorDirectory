export const categories = [
  {
    name: "Дизайн",
    color: "#2563eb",
    children: ["Интерьерный дизайн", "Экстерьерный дизайн", "3D-визуализация"]
  },
  {
    name: "Материалы",
    color: "#16a34a",
    children: ["Поставщики", "Производители"]
  },
  {
    name: "Строительство",
    color: "#f97316",
    children: ["Генеральные подрядчики", "Специализированные подрядчики"]
  },
  {
    name: "Консалтинг",
    color: "#7c3aed",
    children: ["Консалтинговые компании"]
  }
];

export const projectSections = [
  "ТХ",
  "ГП",
  "АР",
  "КР",
  "ЭОМ",
  "ОВ",
  "ВК",
  "СС",
  "СМР",
  "Комплектация"
];

export const requiredProjects = [
  {
    id: "fallback-mp-1562",
    code: "МР-1562",
    name: "Гостиница, Кемерово",
    status: "IN_PROGRESS",
    city: "Кемерово, Россия"
  },
  {
    id: "fallback-mp-1351",
    code: "МР-1351",
    name: "Вилла",
    status: "IN_PROGRESS",
    city: "Барвиха, Россия"
  }
];

export const contractorTabs = [
  { id: "overview", label: "Обзор" },
  { id: "documents", label: "Документы" },
  { id: "reviews", label: "Отзывы" },
  { id: "details", label: "Детали" }
];

export const defaultSubcategory = categories[0].children[0];

export const emptyContractorForm = {
  name: "",
  type: "",
  subcategory: defaultSubcategory,
  city: "",
  country: "",
  website: "",
  email: "",
  phone: "",
  inn: "",
  generalDirector: "",
  sroStatus: "",
  description: "",
  tags: "",
  newCategory: "",
  projectIds: [],
  sections: []
};

export const emptyEmployeeForm = {
  lastName: "",
  firstName: "",
  position: "",
  email: "",
  phone: "",
  extension: "",
  mobile: "",
  comment: ""
};

export const emptyAuthForm = {
  name: "",
  email: "",
  password: ""
};

export function getMainCategoryBySubcategory(subcategory) {
  const category = categories.find((item) => item.children.includes(subcategory));
  return category?.name || "Без категории";
}

export function getProjectYear(project) {
  const date =
    project?.completedAt ||
    project?.startedAt ||
    project?.createdAt ||
    new Date().toISOString();

  return new Date(date).getFullYear();
}

export function getProjectSection(relation, contractor) {
  if (relation?.sections?.length > 0) {
    return relation.sections[0];
  }

  const text = [
    relation?.role,
    relation?.scope,
    contractor?.type,
    contractor?.category?.name,
    contractor?.name
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (text.includes("эом") || text.includes("mep") || text.includes("инжен")) {
    return "ЭОМ";
  }

  if (text.includes("facade") || text.includes("stone") || text.includes("design")) {
    return "АР";
  }

  if (text.includes("construction") || text.includes("general") || text.includes("fit-out")) {
    return "СМР";
  }

  if (text.includes("материал") || text.includes("supplier") || text.includes("постав")) {
    return "Комплектация";
  }

  if (text.includes("консалт")) {
    return "КР";
  }

  return "АР";
}

export function formatLocation(city, country) {
  return [city, country].filter(Boolean).join(", ") || "Локация не указана";
}

export function normalizeContractorFromApi(contractor) {
  const subcategory = contractor.category?.name || "Без категории";
  const projects =
    contractor.projects?.map((relation) => ({
      id: relation.project?.id || relation.id,
      code: relation.project?.code || "Без номера",
      year: getProjectYear(relation.project),
      name: relation.project?.name || "Без названия",
      role: relation.role || "Роль не указана",
      status: relation.status || relation.project?.status || "В работе",
      section: getProjectSection(relation, contractor),
      sections: relation.sections?.length ? relation.sections : [getProjectSection(relation, contractor)]
    })) || [];

  const notes =
    contractor.notes?.map((note) => ({
      id: note.id,
      authorId: note.authorId || note.author?.id || "",
      author: note.author?.name || "Без автора",
      role: note.author?.role || "Команда проекта",
      date: new Date(note.createdAt).toLocaleDateString("ru-RU"),
      text: note.text,
      rating: note.rating || null
    })) || [];

  return {
    id: contractor.id,
    categoryId: contractor.categoryId || contractor.category?.id || "",
    name: contractor.name,
    legalName: contractor.legalName || "",
    type: contractor.type || "Не указан тип",
    category: getMainCategoryBySubcategory(subcategory),
    subcategory,
    cityName: contractor.city || "",
    country: contractor.country || "",
    address: contractor.address || "",
    city: formatLocation(contractor.city, contractor.country),
    website: contractor.website || "—",
    email: contractor.email || "—",
    phone: contractor.phone || "—",
    inn: contractor.inn || "",
    generalDirector: contractor.generalDirector || "",
    sroStatus: contractor.sroStatus || "",
    avatarUrl: contractor.avatarUrl || "",
    tags: contractor.tags || [],
    verified: contractor.verified,
    foundedYear: contractor.foundedYear || "",
    teamSizeMin: contractor.teamSizeMin || "",
    teamSizeMax: contractor.teamSizeMax || "",
    projectScaleMin: contractor.projectScaleMin || "",
    projectScaleMax: contractor.projectScaleMax || "",
    currency: contractor.currency || "RUB",
    founded: contractor.foundedYear ? String(contractor.foundedYear) : "—",
    teamSize:
      contractor.teamSizeMin && contractor.teamSizeMax
        ? `${contractor.teamSizeMin}-${contractor.teamSizeMax}`
        : "—",
    scale:
      contractor.projectScaleMin && contractor.projectScaleMax
        ? `${contractor.projectScaleMin.toLocaleString()} - ${contractor.projectScaleMax.toLocaleString()} ${
            contractor.currency || ""
          }`
        : "—",
    about: contractor.description || "Описание пока не добавлено.",
    projects,
    projectCodes: projects.map((project) => project.code),
    employees:
      contractor.employees?.map((employee) => ({
        id: employee.id,
        lastName: employee.lastName || "",
        firstName: employee.firstName || "",
        position: employee.position || "",
        email: employee.email || "",
        phone: employee.phone || "",
        extension: employee.extension || "",
        mobile: employee.mobile || "",
        comment: employee.comment || ""
      })) || [],
    noteAuthors: notes.map((note) => note.author),
    notes
  };
}

export function normalizeProjectFromApi(project) {
  const overrides = {
    "МР-1562": {
      status: "IN_PROGRESS"
    },
    "МР-1351": {
      city: "Барвиха, Россия"
    }
  };
  const override = overrides[project.code] || {};

  return {
    id: project.id,
    code: project.code || `ПР-${project.id.slice(-4).toUpperCase()}`,
    name: project.name || "Проект без названия",
    status: override.status || project.status || "IN_PROGRESS",
    city: override.city || formatLocation(project.city, project.country),
    contractorLinks:
      project.contractors?.map((relation) => ({
        contractorId: relation.contractorId,
        role: relation.role || "Роль не указана",
        scope: relation.scope || "",
        status: relation.status || "В работе",
        section: getProjectSection(relation, relation.contractor),
        sections: relation.sections?.length
          ? relation.sections
          : [getProjectSection(relation, relation.contractor)]
      })) || []
  };
}

export function createContractorFormFromContractor(contractor) {
  return {
    name: contractor.name || "",
    type: contractor.type === "Не указан тип" ? "" : contractor.type || "",
    subcategory: contractor.subcategory || defaultSubcategory,
    city: contractor.cityName || "",
    country: contractor.country || "",
    website: contractor.website === "—" ? "" : contractor.website || "",
    email: contractor.email === "—" ? "" : contractor.email || "",
    phone: contractor.phone === "—" ? "" : contractor.phone || "",
    inn: contractor.inn || "",
    generalDirector: contractor.generalDirector || "",
    sroStatus: contractor.sroStatus || "",
    description: contractor.about || "",
    tags: contractor.tags.join(", "),
    newCategory: "",
    projectIds: contractor.projects.map((project) => project.id).filter(Boolean),
    sections: [...new Set(contractor.projects.flatMap((project) => project.sections || []))]
  };
}

export function createContractorPayload(form) {
  return {
    ...form,
    name: form.name.trim(),
    type: form.type.trim(),
    subcategory:
      form.subcategory === "__new__"
        ? form.newCategory.trim()
        : form.newCategory.trim() || form.subcategory,
    city: form.city.trim(),
    country: form.country.trim(),
    website: form.website.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    inn: form.inn.trim(),
    generalDirector: form.generalDirector.trim(),
    sroStatus: form.sroStatus.trim(),
    description: form.description.trim(),
    tags: form.tags,
    projectIds: form.projectIds,
    sections: form.sections
  };
}

export function getSearchIndex(contractor) {
  return [
    contractor.name,
    contractor.legalName,
    contractor.type,
    contractor.category,
    contractor.subcategory,
    contractor.city,
    contractor.website,
    contractor.email,
    contractor.phone,
    contractor.about,
    contractor.tags.join(" "),
    contractor.projectCodes.join(" "),
    contractor.projects
      .map((project) => `${project.code} ${project.name} ${project.role} ${project.section}`)
      .join(" "),
    contractor.employees
      .map(
        (employee) =>
          `${employee.lastName} ${employee.firstName} ${employee.position} ${employee.email} ${employee.phone} ${employee.mobile} ${employee.comment}`
      )
      .join(" "),
    contractor.notes.map((note) => `${note.author} ${note.role} ${note.text}`).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getInitialsBaseName(name) {
  const value = String(name || "").trim();
  const prefixMatch = value.match(/^(ООО|ОАО|ЗАО|ИП|ГК)(?=$|[\s"'«»„“”.,:;-])/iu);

  if (!prefixMatch) {
    return value;
  }

  const rest = value.slice(prefixMatch[0].length).trim();

  if (!rest) {
    return value;
  }

  const quotePairs = [
    ["«", "»"],
    ["„", "“"],
    ["“", "”"],
    ['"', '"'],
    ["'", "'"]
  ];

  for (const [openQuote, closeQuote] of quotePairs) {
    if (!rest.startsWith(openQuote)) continue;

    const endIndex = rest.indexOf(closeQuote, openQuote.length);

    if (endIndex > openQuote.length) {
      return rest.slice(openQuote.length, endIndex).trim() || rest;
    }
  }

  return rest;
}

export function getInitials(name) {
  return getInitialsBaseName(name)
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function getWebsiteUrl(website) {
  if (!website || website === "—") {
    return "";
  }

  return /^https?:\/\//i.test(website) ? website : `https://${website}`;
}

export function getContractorShareUrl(contractor) {
  if (typeof window === "undefined") return "";

  return `${window.location.origin}${window.location.pathname}#company=${encodeURIComponent(
    contractor.id
  )}`;
}

export function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function downloadContractorExcel(contractor) {
  const rows = [
    ["Название", contractor.name],
    ["Тип", contractor.type],
    ["Категория", contractor.subcategory],
    ["Город", contractor.cityName],
    ["Страна", contractor.country],
    ["Сайт", contractor.website],
    ["Email", contractor.email],
    ["Телефон", contractor.phone],
    ["ИНН", contractor.inn],
    ["Генеральный директор", contractor.generalDirector],
    ["СРО", contractor.sroStatus],
    ["Описание", contractor.about],
    ["Проекты", contractor.projects.map((project) => `${project.code} ${project.name}`).join("; ")],
    ["Разделы", getContractorSections(contractor).join("; ")]
  ];

  const employeeRows = contractor.employees.map((employee) => [
    getEmployeeName(employee) || "Без имени",
    employee.position,
    employee.email,
    employee.phone,
    employee.extension,
    employee.mobile,
    employee.comment
  ]);

  const html = `
    <html>
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <tr><th colspan="2">Компания</th></tr>
          ${rows
            .map(
              ([label, value]) =>
                `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`
            )
            .join("")}
        </table>
        <br />
        <table border="1">
          <tr>
            <th>Сотрудник</th>
            <th>Должность</th>
            <th>Email</th>
            <th>Телефон</th>
            <th>Доб.</th>
            <th>Мобильный</th>
            <th>Комментарий</th>
          </tr>
          ${employeeRows
            .map(
              (row) =>
                `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
            )
            .join("")}
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${contractor.name.replace(/[\\/:*?"<>|]+/g, "_")}.xls`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

export function downloadContractorCollectionExcel(title, contractors) {
  const rows = contractors.flatMap((contractor) => {
    const baseRow = [
      contractor.name,
      contractor.type,
      contractor.subcategory,
      contractor.city,
      contractor.website,
      contractor.email,
      contractor.phone,
      getContractorSections(contractor).join("; ")
    ];

    if (contractor.employees.length === 0) {
      return [[...baseRow, "", "", "", "", ""]];
    }

    return contractor.employees.map((employee) => [
      ...baseRow,
      getEmployeeName(employee),
      employee.position,
      employee.email,
      employee.phone,
      employee.mobile
    ]);
  });

  const html = `
    <html>
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <tr><th colspan="13">${escapeHtml(title)}</th></tr>
          <tr>
            <th>Компания</th>
            <th>Тип</th>
            <th>Категория</th>
            <th>Локация</th>
            <th>Сайт</th>
            <th>Email</th>
            <th>Телефон</th>
            <th>Разделы</th>
            <th>Сотрудник</th>
            <th>Должность</th>
            <th>Email сотрудника</th>
            <th>Телефон сотрудника</th>
            <th>Мобильный</th>
          </tr>
          ${rows
            .map(
              (row) =>
                `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
            )
            .join("")}
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${title.replace(/[\\/:*?"<>|]+/g, "_")}.xls`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

export function getContractorSections(contractor) {
  return [
    ...new Set(
      contractor.projects.flatMap((project) =>
        project.sections?.length ? project.sections : [project.section]
      )
    )
  ].filter(Boolean);
}

export function hasContractorSection(contractor, section) {
  return getContractorSections(contractor).includes(section);
}

export function getRatingStats(contractor) {
  const ratings = contractor.notes
    .map((note) => note.rating)
    .map((rating) => Number(rating))
    .filter((rating) => rating >= 1 && rating <= 5);

  if (ratings.length === 0) {
    return { average: 0, count: 0 };
  }

  return {
    average: ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
    count: ratings.length
  };
}

export function getPrivateNotes(contractor, currentUser) {
  if (!currentUser) return [];

  return contractor.notes.filter(
    (note) => !note.rating && note.authorId === currentUser.id
  );
}

export function getReviews(contractor) {
  return contractor.notes.filter((note) => note.rating);
}

export function getCategoryGroups(contractors) {
  const knownChildren = new Set(categories.flatMap((category) => category.children));
  const extraChildren = [
    ...new Set(
      contractors
        .map((contractor) => contractor.subcategory)
        .filter((subcategory) => subcategory && !knownChildren.has(subcategory))
    )
  ];

  return extraChildren.length > 0
    ? [
        ...categories,
        {
          name: "Новые категории",
          color: "#0ea5e9",
          children: extraChildren
        }
      ]
    : categories;
}

export function canEditUser(user) {
  return Boolean(user?.canEdit || String(user?.email || "").toLowerCase().includes("metropolis-group.ru"));
}

export function getEmployeeName(employee) {
  return [employee.lastName, employee.firstName].filter(Boolean).join(" ");
}

export function getEmployeeSearchIndex(employee) {
  return [
    employee.lastName,
    employee.firstName,
    employee.position,
    employee.email,
    employee.phone,
    employee.extension,
    employee.mobile,
    employee.comment
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function createEmployeePayload(form) {
  return {
    lastName: form.lastName.trim(),
    firstName: form.firstName.trim(),
    position: form.position.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    extension: form.extension.trim(),
    mobile: form.mobile.trim(),
    comment: form.comment.trim()
  };
}

export function createEmployeeForm(employee) {
  return employee ? { ...emptyEmployeeForm, ...employee } : emptyEmployeeForm;
}

export function getProjectSortValue(project) {
  const primaryText = [project?.code, project?.name].filter(Boolean).join(" ");
  const fallbackText = project?.id || "";
  const matches = primaryText.match(/\d+/g) || fallbackText.match(/\d+/g);

  if (!matches) {
    return 0;
  }

  return Math.max(...matches.map((value) => Number.parseInt(value, 10)));
}

export function sortProjectsByNumberDesc(projects) {
  return [...projects].sort(
    (left, right) => getProjectSortValue(right) - getProjectSortValue(left)
  );
}

export function getProjectContractors(project, contractors) {
  if (!project) return [];

  return project.contractorLinks
    .map((link) => {
      const contractor = contractors.find((item) => item.id === link.contractorId);
      return contractor ? { ...contractor, projectLink: link } : null;
    })
    .filter(Boolean);
}

export function getStatusLabel(status) {
  const labels = {
    PLANNED: "Планируется",
    IN_PROGRESS: "В работе",
    COMPLETED: "Завершен",
    CANCELLED: "Отменен"
  };

  return labels[status] || status || "В работе";
}
