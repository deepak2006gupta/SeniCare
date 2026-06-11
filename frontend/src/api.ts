import type { Assessment, Elder } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getElder(): Promise<Elder> {
  return parseResponse(await fetch(`${API_URL}/api/elders/1`));
}

export async function getAssessments(): Promise<Assessment[]> {
  return parseResponse(await fetch(`${API_URL}/api/elders/1/assessments`));
}

export async function runDemo(): Promise<Assessment> {
  return parseResponse(
    await fetch(`${API_URL}/api/demo/run`, { method: "POST" }),
  );
}

export function assessmentSocket(): WebSocket {
  const socketUrl = API_URL.replace(/^http/, "ws");
  return new WebSocket(`${socketUrl}/ws/elders/1`);
}
