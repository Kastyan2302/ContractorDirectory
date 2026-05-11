const API_URL =
  import.meta.env.VITE_API_URL ||
  "/api";
let authToken = "";

export function setAuthToken(token) {
  authToken = token || "";
}

function getAuthHeaders() {
  return authToken
    ? {
        Authorization: `Bearer ${authToken}`
      }
    : {};
}

function getJsonHeaders() {
  return {
    "Content-Type": "application/json",
    ...getAuthHeaders()
  };
}

export async function registerUser(payload) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Не удалось зарегистрироваться");
  }

  return response.json();
}

export async function loginUser(payload) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Не удалось войти");
  }

  return response.json();
}

export async function getCurrentUser() {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Сессия не найдена");
  }

  return response.json();
}

export async function getContractors(search = "") {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString();
  const response = await fetch(`${API_URL}/contractors${query ? `?${query}` : ""}`);

  if (!response.ok) {
    throw new Error("Не удалось загрузить подрядчиков");
  }

  return response.json();
}

export async function createContractorNote(contractorId, text, rating = null) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}/notes`, {
    method: "POST",
    headers: getJsonHeaders(),
    body: JSON.stringify({ text, rating })
  });

  if (!response.ok) {
    throw new Error("Не удалось добавить заметку");
  }

  return response.json();
}

export async function updateContractorNote(contractorId, noteId, text, rating = null) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}/notes/${noteId}`, {
    method: "PATCH",
    headers: getJsonHeaders(),
    body: JSON.stringify({ text, rating })
  });

  if (!response.ok) {
    throw new Error("Не удалось обновить заметку");
  }

  return response.json();
}

export async function deleteContractorNote(contractorId, noteId) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}/notes/${noteId}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Не удалось удалить заметку");
  }

  return response.json();
}

export async function getProjects() {
  const response = await fetch(`${API_URL}/projects`);

  if (!response.ok) {
    throw new Error("Не удалось загрузить проекты");
  }

  return response.json();
}

export async function createContractor(payload) {
  const response = await fetch(`${API_URL}/contractors`, {
    method: "POST",
    headers: getJsonHeaders(),
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Не удалось добавить подрядчика");
  }

  return response.json();
}

export async function updateContractor(contractorId, payload) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}`, {
    method: "PATCH",
    headers: getJsonHeaders(),
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Не удалось обновить подрядчика");
  }

  return response.json();
}

export async function deleteContractor(contractorId) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error("Не удалось удалить подрядчика");
  }

  return response.json();
}

export async function updateContractorAvatar(contractorId, avatarUrl) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}/avatar`, {
    method: "PATCH",
    headers: getJsonHeaders(),
    body: JSON.stringify({ avatarUrl })
  });

  if (!response.ok) {
    throw new Error("Не удалось обновить аватарку");
  }

  return response.json();
}

export async function createContractorEmployee(contractorId, payload) {
  const response = await fetch(`${API_URL}/contractors/${contractorId}/employees`, {
    method: "POST",
    headers: getJsonHeaders(),
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Не удалось добавить сотрудника");
  }

  return response.json();
}

export async function updateContractorEmployee(contractorId, employeeId, payload) {
  const response = await fetch(
    `${API_URL}/contractors/${contractorId}/employees/${employeeId}`,
    {
      method: "PATCH",
      headers: getJsonHeaders(),
      body: JSON.stringify(payload)
    }
  );

  if (!response.ok) {
    throw new Error("Не удалось обновить сотрудника");
  }

  return response.json();
}

export async function deleteContractorEmployee(contractorId, employeeId) {
  const response = await fetch(
    `${API_URL}/contractors/${contractorId}/employees/${employeeId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders()
    }
  );

  if (!response.ok) {
    throw new Error("Не удалось удалить сотрудника");
  }

  return response.json();
}
