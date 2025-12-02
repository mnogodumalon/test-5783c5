// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Kursanmeldungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kurs?: string; // applookup -> URL zu 'Kurse' Record
    teilnehmer?: string;
    anmeldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    status?: 'aktiv' | 'inaktiv' | 'warteliste';
    bemerkungen?: string;
  };
}

export interface Teilnehmer {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    email?: string;
    telefon?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    notfallkontakt_name?: string;
    notfallkontakt_telefon?: string;
  };
}

export interface Nachrichten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    betreff?: string;
    nachrichtentext?: string;
    nachrichtentyp?: 'allgemein' | 'kursspezifisch' | 'teilnehmerspezifisch';
    kurs_referenz?: string; // applookup -> URL zu 'Kurse' Record
    teilnehmer_referenz?: string; // applookup -> URL zu 'Teilnehmer' Record
    sendedatum?: string; // Format: YYYY-MM-DD oder ISO String
    prioritaet?: 'normal' | 'hoch' | 'dringend';
  };
}

export interface Zahlungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kursanmeldung?: string; // applookup -> URL zu 'Kursanmeldungen' Record
    betrag?: number;
    zahlungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    zahlungsmethode?: 'bar' | 'ueberweisung' | 'paypal' | 'kreditkarte' | 'ec_karte';
    zahlungsstatus?: 'bezahlt' | 'ausstehend' | 'teilweise';
    bemerkungen_zahlung?: string;
  };
}

export interface Antworten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    nachricht_referenz?: string; // applookup -> URL zu 'Nachrichten' Record
    antworttext?: string;
    absender?: 'teilnehmer' | 'kursleitung';
    antwortdatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Kurse {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    dauer_minuten?: number;
    preis?: number;
    max_teilnehmer?: number;
    kursleiter?: string;
    kursname?: string;
    beschreibung?: string;
    yoga_stil?: 'hatha' | 'vinyasa' | 'yin' | 'ashtanga' | 'kundalini' | 'restorative' | 'power' | 'bikram';
    wochentag?: 'montag' | 'dienstag' | 'mittwoch' | 'donnerstag' | 'freitag' | 'samstag' | 'sonntag';
    uhrzeit?: string;
  };
}

export const APP_IDS = {
  KURSANMELDUNGEN: '690dca93b8d09efb3558f421',
  TEILNEHMER: '690dca937c0fa483ca791dda',
  NACHRICHTEN: '690dca953a882ed344bf6f35',
  ZAHLUNGEN: '690dca9410581e53858c3b2c',
  ANTWORTEN: '690dca950d0c1707bc74bfbc',
  KURSE: '690dca7b0f89dd1286c608f1',
} as const;

// Helper Types for creating new records
export type CreateKursanmeldungen = Kursanmeldungen['fields'];
export type CreateTeilnehmer = Teilnehmer['fields'];
export type CreateNachrichten = Nachrichten['fields'];
export type CreateZahlungen = Zahlungen['fields'];
export type CreateAntworten = Antworten['fields'];
export type CreateKurse = Kurse['fields'];