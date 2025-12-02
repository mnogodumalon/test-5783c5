import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Kurse, Kursanmeldungen, Teilnehmer, Zahlungen, Nachrichten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, Calendar, Euro, TrendingUp, AlertCircle, CheckCircle, PlusCircle, Mail, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardData {
  kurse: Kurse[];
  anmeldungen: Kursanmeldungen[];
  teilnehmer: Teilnehmer[];
  zahlungen: Zahlungen[];
  nachrichten: Nachrichten[];
}

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6', '#f97316'];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form State für neue Kursanmeldung
  const [formData, setFormData] = useState({
    kurs: '',
    teilnehmer: '',
    anmeldedatum: format(new Date(), 'yyyy-MM-dd'),
    status: 'aktiv' as 'aktiv' | 'inaktiv' | 'warteliste',
    bemerkungen: ''
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [kurse, anmeldungen, teilnehmer, zahlungen, nachrichten] = await Promise.all([
        LivingAppsService.getKurse(),
        LivingAppsService.getKursanmeldungen(),
        LivingAppsService.getTeilnehmer(),
        LivingAppsService.getZahlungen(),
        LivingAppsService.getNachrichten()
      ]);

      setData({ kurse, anmeldungen, teilnehmer, zahlungen, nachrichten });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  // Handler für neue Kursanmeldung
  async function handleSubmitAnmeldung() {
    if (!formData.kurs || !formData.teilnehmer) {
      setError('Bitte Kurs und Teilnehmer auswählen');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await LivingAppsService.createKursanmeldungenEntry({
        kurs: createRecordUrl(APP_IDS.KURSE, formData.kurs),
        teilnehmer: createRecordUrl(APP_IDS.TEILNEHMER, formData.teilnehmer),
        anmeldedatum: formData.anmeldedatum,
        status: formData.status,
        bemerkungen: formData.bemerkungen
      });

      setSubmitSuccess(true);
      setTimeout(() => {
        setDialogOpen(false);
        setSubmitSuccess(false);
        setFormData({
          kurs: '',
          teilnehmer: '',
          anmeldedatum: format(new Date(), 'yyyy-MM-dd'),
          status: 'aktiv',
          bemerkungen: ''
        });
        loadData(); // Reload data
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Erstellen der Anmeldung');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!data) return null;

  // --- KPIs BERECHNUNG ---
  const totalKurse = data.kurse.length;
  const totalTeilnehmer = data.teilnehmer.length;
  const aktiveAnmeldungen = data.anmeldungen.filter(a => a.fields.status === 'aktiv').length;

  // Zahlungs-Statistiken
  const gesamtEinnahmen = data.zahlungen
    .filter(z => z.fields.zahlungsstatus === 'bezahlt')
    .reduce((sum, z) => sum + (z.fields.betrag || 0), 0);

  const ausstehendeZahlungen = data.zahlungen
    .filter(z => z.fields.zahlungsstatus === 'ausstehend')
    .reduce((sum, z) => sum + (z.fields.betrag || 0), 0);

  const bezahlteZahlungen = data.zahlungen.filter(z => z.fields.zahlungsstatus === 'bezahlt').length;
  const ausstehendeZahlungenCount = data.zahlungen.filter(z => z.fields.zahlungsstatus === 'ausstehend').length;

  // Nachrichten-Statistiken
  const dringendeNachrichten = data.nachrichten.filter(n => n.fields.prioritaet === 'dringend').length;
  const hoheNachrichten = data.nachrichten.filter(n => n.fields.prioritaet === 'hoch').length;

  // Anmeldungen nach Status
  const statusData = [
    { name: 'Aktiv', value: data.anmeldungen.filter(a => a.fields.status === 'aktiv').length },
    { name: 'Warteliste', value: data.anmeldungen.filter(a => a.fields.status === 'warteliste').length },
    { name: 'Inaktiv', value: data.anmeldungen.filter(a => a.fields.status === 'inaktiv').length }
  ].filter(item => item.value > 0);

  // Anmeldungen pro Kurs
  const anmeldungenProKurs = data.kurse.map(kurs => {
    const count = data.anmeldungen.filter(a => {
      const kursId = extractRecordId(a.fields.kurs);
      return kursId === kurs.record_id && a.fields.status === 'aktiv';
    }).length;

    return {
      name: kurs.fields.kursname || 'Unbekannt',
      anmeldungen: count,
      maxTeilnehmer: kurs.fields.max_teilnehmer || 0,
      auslastung: kurs.fields.max_teilnehmer ? Math.round((count / kurs.fields.max_teilnehmer) * 100) : 0
    };
  }).sort((a, b) => b.anmeldungen - a.anmeldungen);

  // Yoga-Stil Verteilung
  const yogaStilData = data.kurse.reduce((acc, kurs) => {
    const stil = kurs.fields.yoga_stil || 'Unbekannt';
    const anmeldungen = data.anmeldungen.filter(a => {
      const kursId = extractRecordId(a.fields.kurs);
      return kursId === kurs.record_id && a.fields.status === 'aktiv';
    }).length;

    const existing = acc.find(item => item.name === stil);
    if (existing) {
      existing.value += anmeldungen;
    } else {
      acc.push({ name: stil, value: anmeldungen });
    }
    return acc;
  }, [] as Array<{ name: string; value: number }>).filter(item => item.value > 0);

  // Zahlungsmethoden Verteilung
  const zahlungsmethodenData = data.zahlungen.reduce((acc, zahlung) => {
    const methode = zahlung.fields.zahlungsmethode || 'Unbekannt';
    const existing = acc.find(item => item.name === methode);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: methode, value: 1 });
    }
    return acc;
  }, [] as Array<{ name: string; value: number }>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Yoga Kursverwaltung
            </h1>
            <p className="text-muted-foreground mt-2">
              Verwaltung von Kursen, Teilnehmern und Anmeldungen
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                <PlusCircle className="mr-2 h-5 w-5" />
                Neue Kursanmeldung
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Neue Kursanmeldung erstellen</DialogTitle>
                <DialogDescription>
                  Melden Sie einen Teilnehmer für einen Kurs an
                </DialogDescription>
              </DialogHeader>

              {submitSuccess ? (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Anmeldung erfolgreich erstellt!
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4 py-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="kurs">Kurs *</Label>
                    <Select value={formData.kurs} onValueChange={(value) => setFormData({ ...formData, kurs: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Kurs auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {data.kurse.map(kurs => (
                          <SelectItem key={kurs.record_id} value={kurs.record_id}>
                            {kurs.fields.kursname} - {kurs.fields.wochentag} {kurs.fields.uhrzeit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="teilnehmer">Teilnehmer *</Label>
                    <Select value={formData.teilnehmer} onValueChange={(value) => setFormData({ ...formData, teilnehmer: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Teilnehmer auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {data.teilnehmer.map(t => (
                          <SelectItem key={t.record_id} value={t.record_id}>
                            {t.fields.vorname} {t.fields.nachname}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="anmeldedatum">Anmeldedatum</Label>
                    <Input
                      id="anmeldedatum"
                      type="date"
                      value={formData.anmeldedatum}
                      onChange={(e) => setFormData({ ...formData, anmeldedatum: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="aktiv">Aktiv</SelectItem>
                        <SelectItem value="warteliste">Warteliste</SelectItem>
                        <SelectItem value="inaktiv">Inaktiv</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bemerkungen">Bemerkungen</Label>
                    <Textarea
                      id="bemerkungen"
                      value={formData.bemerkungen}
                      onChange={(e) => setFormData({ ...formData, bemerkungen: e.target.value })}
                      placeholder="Optional..."
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {!submitSuccess && (
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                    Abbrechen
                  </Button>
                  <Button onClick={handleSubmitAnmeldung} disabled={submitting}>
                    {submitting ? 'Speichern...' : 'Anmeldung erstellen'}
                  </Button>
                </DialogFooter>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-white/80 backdrop-blur border-purple-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Kurse</CardTitle>
              <Calendar className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{totalKurse}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Verschiedene Yoga-Kurse
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur border-pink-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Teilnehmer</CardTitle>
              <Users className="h-4 w-4 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-pink-600">{totalTeilnehmer}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {aktiveAnmeldungen} aktive Anmeldungen
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur border-green-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Einnahmen</CardTitle>
              <Euro className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {gesamtEinnahmen.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {bezahlteZahlungen} bezahlte Zahlungen
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur border-orange-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Ausstehend</CardTitle>
              <CreditCard className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {ausstehendeZahlungen.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {ausstehendeZahlungenCount} offene Zahlungen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Warnungen und Benachrichtigungen */}
        {(dringendeNachrichten > 0 || hoheNachrichten > 0 || ausstehendeZahlungenCount > 5) && (
          <div className="space-y-3">
            {dringendeNachrichten > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{dringendeNachrichten} dringende Nachricht(en)</strong> benötigen Ihre Aufmerksamkeit
                </AlertDescription>
              </Alert>
            )}
            {hoheNachrichten > 0 && (
              <Alert className="border-orange-200 bg-orange-50">
                <Mail className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-800">
                  {hoheNachrichten} Nachricht(en) mit hoher Priorität vorhanden
                </AlertDescription>
              </Alert>
            )}
            {ausstehendeZahlungenCount > 5 && (
              <Alert className="border-yellow-200 bg-yellow-50">
                <TrendingUp className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800">
                  {ausstehendeZahlungenCount} ausstehende Zahlungen im Wert von {ausstehendeZahlungen.toFixed(2)} €
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Charts Row 1 */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Anmeldungen pro Kurs */}
          <Card className="bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle>Anmeldungen pro Kurs</CardTitle>
              <CardDescription>Aktive Anmeldungen vs. Maximale Teilnehmerzahl</CardDescription>
            </CardHeader>
            <CardContent>
              {anmeldungenProKurs.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={anmeldungenProKurs}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="anmeldungen" fill="#8b5cf6" name="Anmeldungen" />
                    <Bar dataKey="maxTeilnehmer" fill="#ec4899" name="Max. Teilnehmer" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Keine Daten verfügbar
                </div>
              )}
            </CardContent>
          </Card>

          {/* Anmeldestatus */}
          <Card className="bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle>Anmeldestatus</CardTitle>
              <CardDescription>Verteilung nach Status</CardDescription>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Keine Anmeldungen vorhanden
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Yoga-Stil Beliebtheit */}
          <Card className="bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle>Beliebteste Yoga-Stile</CardTitle>
              <CardDescription>Nach Anzahl der Anmeldungen</CardDescription>
            </CardHeader>
            <CardContent>
              {yogaStilData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={yogaStilData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {yogaStilData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Keine Daten verfügbar
                </div>
              )}
            </CardContent>
          </Card>

          {/* Zahlungsmethoden */}
          <Card className="bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle>Zahlungsmethoden</CardTitle>
              <CardDescription>Verteilung der verwendeten Zahlungsmethoden</CardDescription>
            </CardHeader>
            <CardContent>
              {zahlungsmethodenData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={zahlungsmethodenData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#10b981" name="Anzahl" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Keine Zahlungen vorhanden
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Kurs-Übersicht */}
        <Card className="bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle>Kurs-Übersicht</CardTitle>
            <CardDescription>Alle verfügbaren Yoga-Kurse</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.kurse.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Keine Kurse vorhanden</p>
              ) : (
                data.kurse.map(kurs => {
                  const anmeldungenCount = data.anmeldungen.filter(a => {
                    const kursId = extractRecordId(a.fields.kurs);
                    return kursId === kurs.record_id && a.fields.status === 'aktiv';
                  }).length;

                  const auslastung = kurs.fields.max_teilnehmer
                    ? Math.round((anmeldungenCount / kurs.fields.max_teilnehmer) * 100)
                    : 0;

                  const istVoll = anmeldungenCount >= (kurs.fields.max_teilnehmer || 999);

                  return (
                    <div key={kurs.record_id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{kurs.fields.kursname || 'Unbenannt'}</h3>
                            {istVoll && <Badge variant="destructive">Ausgebucht</Badge>}
                            {kurs.fields.yoga_stil && (
                              <Badge variant="secondary" className="capitalize">
                                {kurs.fields.yoga_stil}
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>{kurs.fields.beschreibung}</p>
                            <div className="flex flex-wrap gap-4 mt-2">
                              {kurs.fields.wochentag && kurs.fields.uhrzeit && (
                                <span className="capitalize">
                                  📅 {kurs.fields.wochentag} um {kurs.fields.uhrzeit}
                                </span>
                              )}
                              {kurs.fields.dauer_minuten && (
                                <span>⏱️ {kurs.fields.dauer_minuten} Min.</span>
                              )}
                              {kurs.fields.kursleiter && (
                                <span>👤 {kurs.fields.kursleiter}</span>
                              )}
                              {kurs.fields.preis !== undefined && (
                                <span>💰 {kurs.fields.preis.toFixed(2)} €</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-purple-600">
                            {anmeldungenCount}/{kurs.fields.max_teilnehmer || '∞'}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {auslastung > 0 ? `${auslastung}% Auslastung` : 'Keine Anmeldungen'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Zuletzt aktualisiert: {format(new Date(), 'PPP, HH:mm', { locale: de })} Uhr</p>
        </div>
      </div>
    </div>
  );
}
