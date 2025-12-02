// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Kursanmeldungen, Teilnehmer, Nachrichten, Zahlungen, Antworten, Kurse } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://corsproxy.io/?url=https://my.living-apps.de/rest';
const API_KEY = '6915f82bvjhmjGdAXfmtRdIngjeJzOsrjomInMXbhmTSyNJASDLxVNRneftfuMgeYUuXSAbFSGMQrRnynpHVbJfOUfniYDFFGN'

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- KURSANMELDUNGEN ---
  static async getKursanmeldungen(): Promise<Kursanmeldungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getKursanmeldungenEntry(id: string): Promise<Kursanmeldungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createKursanmeldungenEntry(fields: Kursanmeldungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSANMELDUNGEN}/records`, { fields });
  }
  static async updateKursanmeldungenEntry(id: string, fields: Partial<Kursanmeldungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`, { fields });
  }
  static async deleteKursanmeldungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSANMELDUNGEN}/records/${id}`);
  }

  // --- TEILNEHMER ---
  static async getTeilnehmer(): Promise<Teilnehmer[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getTeilnehmerEntry(id: string): Promise<Teilnehmer | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createTeilnehmerEntry(fields: Teilnehmer['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEILNEHMER}/records`, { fields });
  }
  static async updateTeilnehmerEntry(id: string, fields: Partial<Teilnehmer['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`, { fields });
  }
  static async deleteTeilnehmerEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
  }

  // --- NACHRICHTEN ---
  static async getNachrichten(): Promise<Nachrichten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.NACHRICHTEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getNachrichtenEntry(id: string): Promise<Nachrichten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.NACHRICHTEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createNachrichtenEntry(fields: Nachrichten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.NACHRICHTEN}/records`, { fields });
  }
  static async updateNachrichtenEntry(id: string, fields: Partial<Nachrichten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.NACHRICHTEN}/records/${id}`, { fields });
  }
  static async deleteNachrichtenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.NACHRICHTEN}/records/${id}`);
  }

  // --- ZAHLUNGEN ---
  static async getZahlungen(): Promise<Zahlungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZAHLUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getZahlungenEntry(id: string): Promise<Zahlungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZAHLUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createZahlungenEntry(fields: Zahlungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ZAHLUNGEN}/records`, { fields });
  }
  static async updateZahlungenEntry(id: string, fields: Partial<Zahlungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ZAHLUNGEN}/records/${id}`, { fields });
  }
  static async deleteZahlungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ZAHLUNGEN}/records/${id}`);
  }

  // --- ANTWORTEN ---
  static async getAntworten(): Promise<Antworten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ANTWORTEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getAntwortenEntry(id: string): Promise<Antworten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ANTWORTEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createAntwortenEntry(fields: Antworten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ANTWORTEN}/records`, { fields });
  }
  static async updateAntwortenEntry(id: string, fields: Partial<Antworten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ANTWORTEN}/records/${id}`, { fields });
  }
  static async deleteAntwortenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ANTWORTEN}/records/${id}`);
  }

  // --- KURSE ---
  static async getKurse(): Promise<Kurse[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getKurseEntry(id: string): Promise<Kurse | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createKurseEntry(fields: Kurse['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSE}/records`, { fields });
  }
  static async updateKurseEntry(id: string, fields: Partial<Kurse['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSE}/records/${id}`, { fields });
  }
  static async deleteKurseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSE}/records/${id}`);
  }

}