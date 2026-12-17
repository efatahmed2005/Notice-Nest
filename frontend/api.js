let csrfToken = "";

export function setCsrfToken(token) {
  csrfToken = token || "";
}

export async function api(path, { method = "GET", body, formData } = {}) {
  const headers = {};
  if (csrfToken && !["GET", "HEAD"].includes(method)) {
    headers["X-CSRF-Token"] = csrfToken;
  }
  let requestBody;
  if (formData) {
    requestBody = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }
  const response = await fetch(path, {
    method,
    headers,
    body: requestBody,
    credentials: "same-origin",
  });
  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }
  if (!response.ok) {
    throw new Error(data?.error || "The request could not be completed.");
  }
  return data;
}
