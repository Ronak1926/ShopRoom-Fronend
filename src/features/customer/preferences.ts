import { apiClient } from "@/utils/apiClient";
import { localUtcOffsetMinutes } from "./clock";

export interface QuietHours {
  enabled: boolean;
  startMin: number;
  endMin: number;
}

export interface Preferences {
  quietHours: QuietHours;
  /** Null means offers from any distance. */
  maxOfferRadiusKm: number | null;
  radiusChoicesKm: number[];
}

export interface PreferencesUpdate {
  quietHours?: QuietHours;
  maxOfferRadiusKm?: number | null;
}

export async function getPreferences(): Promise<Preferences> {
  const { data } = await apiClient.get<{ data: Preferences }>("/api/customers/me/preferences");
  return data.data;
}

/** Saves the change together with this device's UTC offset, so quiet hours are read in the customer's own time. */
export async function savePreferences(update: PreferencesUpdate): Promise<Preferences> {
  const { data } = await apiClient.patch<{ data: Preferences }>("/api/customers/me/preferences", { ...update, utcOffsetMin: localUtcOffsetMinutes() });
  return data.data;
}

export interface DeviceSummary {
  id: string;
  platform: string;
  /** For example "Chrome on Windows". */
  device: string;
  lastSeenAt: string;
  addedAt: string;
}

export async function listDevices(): Promise<DeviceSummary[]> {
  const { data } = await apiClient.get<{ data: { devices: DeviceSummary[] } }>("/api/customers/me/devices");
  return data.data.devices;
}

export async function removeDevice(id: string): Promise<void> {
  await apiClient.delete(`/api/customers/me/devices/${encodeURIComponent(id)}`);
}
