
const BASE_URL = "https://magnus-backend-mwzg.onrender.com/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json();

  if (!res.ok) throw new Error(data.detail || "Request failed");

  return data;
}

export const api = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  listEmployees: ({ name = "", mobile = "", page = 1, pageSize = 5 }) => {
    const params = new URLSearchParams({ name, mobile, page, page_size: pageSize });
    return request(`/employees?${params.toString()}`);
  },

  createEmployee: (payload) =>
    request("/employees", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateEmployee: (id, payload) =>
    request(`/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteEmployee: (id) =>
    request(`/employees/${id}`, { method: "DELETE" }),
};
