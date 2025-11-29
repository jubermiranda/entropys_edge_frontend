const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

let accessToken: string | null = null;
let getRefreshToken: (() => Promise<boolean>) | null = null;

const resolveUrl = (input: RequestInfo) => {
  if (typeof input === "string" && !input.startsWith("http")) {
    return `${apiUrl}${input}`;
  }
  return input;
};

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function registerRefreshHandler(handler: () => Promise<boolean>) {
  getRefreshToken = handler;
}

async function fetchWithRefresh(input: RequestInfo, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers = new Headers(init.headers);
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(resolveUrl(input), {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && retry && getRefreshToken) {
    const refreshed = await getRefreshToken();
    if (refreshed) {
      return fetchWithRefresh(input, init, false);
    }
  }

  return response;
}

export const http = {
  get: (path: string, init?: RequestInit) => fetchWithRefresh(path, { ...init, method: "GET" }),
  post: (path: string, body?: unknown, init?: RequestInit) =>
    fetchWithRefresh(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      ...init,
    }),
  patch: (path: string, body?: unknown, init?: RequestInit) =>
    fetchWithRefresh(path, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      ...init,
    }),
  del: (path: string, init?: RequestInit) =>
    fetchWithRefresh(path, { ...init, method: "DELETE" }),
};
