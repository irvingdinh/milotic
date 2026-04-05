import type { ApiUser } from "@/apps/user/lib/types";

export async function fetchAuth(): Promise<{ data: ApiUser | null }> {
  const res = await fetch("/api/auth");
  return res.json();
}

export async function postLogin(
  idToken: string,
): Promise<{ data: ApiUser | null }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

export async function postLogout(): Promise<{ data: null }> {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  return res.json();
}
