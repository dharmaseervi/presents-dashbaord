const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export async function apiFetch(path: string, options?: RequestInit) {
  const token = typeof window !== "undefined" ? localStorage.getItem("presentsz_token") : null;
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });
  return res;
}

export function saveAuth(token: string, professorId: string) {
  localStorage.setItem("presentsz_token", token);
  localStorage.setItem("presentsz_professor_id", professorId);
}

export function clearAuth() {
  localStorage.removeItem("presentsz_token");
  localStorage.removeItem("presentsz_professor_id");
}

export function getProfessorId() {
  return typeof window !== "undefined" ? localStorage.getItem("presentsz_professor_id") : null;
}

export function getToken() {
  return typeof window !== "undefined" ? localStorage.getItem("presentsz_token") : null;
}

