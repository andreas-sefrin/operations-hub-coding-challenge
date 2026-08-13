import type { AssetComponentOption, AssetSummary, CreateIncidentRequest } from './models';

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

export function getAssets(): Promise<AssetSummary[]> {
  return getJson<AssetSummary[]>('/api/assets');
}

export function getAssetComponents(assetCode: string): Promise<AssetComponentOption[]> {
  return getJson<AssetComponentOption[]>(`/api/assets/${encodeURIComponent(assetCode)}/components`);
}

export async function createIncident(request: CreateIncidentRequest): Promise<void> {
  const response = await fetch('/api/incidents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(error?.message ?? 'Could not create the incident.');
  }
}
