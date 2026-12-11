import {
  ArrowLeft,
  Camera,
  Car,
  CircleCheck,
  CircleX,
  CloudSun,
  Magnet,
  RadioTower,
  Smartphone,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Wissen – Big Data im Verkehr | Datenburg",
  description: "Wofür wird Big Data im Verkehr eingesetzt, welche Daten werden gesammelt und welche Vor- und Nachteile gibt es?",
};

const USES = [
  ["Ampelsteuerung", "Sensoren zählen Fahrzeuge, Ampeln passen ihre Grünphasen live an und bilden „grüne Wellen“."],
  ["Stauerkennung & Navigation", "Navi-Apps erkennen aus Handydaten Staus in Echtzeit, sagen sie vorher und berechnen Umleitungen."],
  ["Bus & Bahn planen", "Fahrgastzählungen und Ticketdaten zeigen, welche Linien wann voll sind. Takt und Linien werden angepasst."],
  ["Rettung & Sicherheit", "Rettungswagen bekommen automatisch Grün, eCall meldet Unfälle sofort, Unfallschwerpunkte werden erkannt."],
  ["Vorausschauende Wartung", "Sensoren an Weichen, Zügen und Bussen melden Verschleiß, bevor etwas ausfällt."],
  ["Autonomes Fahren", "Selbstfahrende Autos erzeugen und verarbeiten riesige Mengen an Kamera-, Radar- und Lidar-Daten."],
  ["Sharing & Logistik", "Carsharing, E-Scooter und Paketdienste berechnen aus Daten, wo Fahrzeuge gebraucht werden und welche Route am schnellsten ist."],
  ["Maut", "Die Lkw-Maut in Deutschland wird über GPS-Geräte in den Lkw automatisch nach gefahrenen Kilometern berechnet."],
];

const SOURCES: [LucideIcon, string, string, string][] = [
  [Smartphone, "Handy-GPS / Navi-Apps", "Standort, Uhrzeit, Geschwindigkeit", "Live-Verkehrslage, Staumeldungen, Reisezeiten"],
  [Magnet, "Induktionsschleifen", "Fahrzeuge, die über eine Stelle fahren", "Ampelsteuerung, Verkehrszählung"],
  [Camera, "Kameras", "Bilder von Straßen und Kreuzungen", "Fahrzeuge zählen und unterscheiden, Unfälle erkennen"],
  [Ticket, "Ticket- & Fahrgastdaten", "Fahrten, Ein- und Ausstiege in Bus und Bahn", "Fahrpläne, Takt, neue Linien"],
  [Car, "Fahrzeugsensoren", "Tempo, Bremsen, Airbag, Umgebung (Radar, Kamera)", "eCall-Notruf, Fahrassistenz, autonomes Fahren"],
  [RadioTower, "Mobilfunkdaten", "Mit welchem Funkmast ein Handy verbunden ist", "Anonymisierte Pendlerströme für die Planung"],
  [CloudSun, "Wetterdaten", "Temperatur, Regen, Glätte, Sicht", "Stau- und Unfallprognosen, Winterdienst"],
];

const PIPELINE = [
  ["1. Sammeln", "Sensoren, Handys, Autos und Tickets liefern ständig neue Daten."],
  ["2. Speichern", "Die Daten landen in großen Datenbanken und Rechenzentren (Cloud), oft anonymisiert."],
  ["3. Auswerten", "Algorithmen und KI (maschinelles Lernen) finden Muster und berechnen Prognosen."],
  ["4. Handeln", "Ampeln schalten, Navis leiten um, Busse fahren öfter, Techniker reparieren rechtzeitig."],
];

const PROS = [
  "Weniger Stau und kürzere Fahrzeiten",
  "Weniger Abgase und CO₂, weil weniger gestanden und gesucht wird",
  "Mehr Sicherheit: schnellere Rettung, Unfallschwerpunkte werden erkannt",
  "Weniger Ausfälle durch vorausschauende Wartung",
  "Bessere Planung: Geld für Straßen, Busse und Bahnen wird gezielter eingesetzt",
  "Bequemer unterwegs: Echtzeit-Infos in Apps, Sharing-Angebote",
];

const CONS = [
  "Datenschutz: Bewegungsdaten verraten Wohnort, Schule, Arbeit, Hobbys",
  "„Anonym“ ist oft nicht anonym – wenige Datenpunkte reichen zur Identifizierung",
  "Überwachung und Missbrauch: Daten können verkauft oder zweckentfremdet werden",
  "Hackerangriffe und Ausfälle können den ganzen Verkehr lahmlegen",
  "Algorithmen können Fehler machen oder Probleme verlagern (z. B. Verkehr in Wohngebiete)",
  "Hohe Kosten und Abhängigkeit von großen Technikfirmen",
];

const REFERENCES = [
  ["Big Data – Wikipedia", "https://de.wikipedia.org/wiki/Big_Data"],
  ["Floating Car Data – Wikipedia", "https://de.wikipedia.org/wiki/Floating_Car_Data"],
  ["Induktionsschleife – Wikipedia", "https://de.wikipedia.org/wiki/Induktionsschleife"],
  ["eCall – Wikipedia", "https://de.wikipedia.org/wiki/ECall"],
  [
    "de Montjoye u. a. (2013): Unique in the Crowd – The privacy bounds of human mobility. Scientific Reports 3, 1376",
    "https://www.nature.com/articles/srep01376",
  ],
  [
    "Ghena u. a. (2014): Green Lights Forever – Analyzing the Security of Traffic Infrastructure. USENIX WOOT",
    "https://www.usenix.org/conference/woot14/workshop-program/presentation/ghena",
  ],
  ["Datenschutz-Grundverordnung (DSGVO)", "https://dsgvo-gesetz.de/"],
  ["EU-KI-Verordnung (AI Act), Verordnung (EU) 2024/1689", "https://eur-lex.europa.eu/eli/reg/2024/1689/oj"],
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-6">
      <h2 className="font-mono text-2xl font-bold text-phosphor">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

export default function WissenPage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <nav className="flex flex-wrap items-center justify-between gap-3 font-mono text-sm">
        <Link href="/" className="text-phosphor underline underline-offset-4">
          <Icon as={ArrowLeft} /> Zurück zum Spiel
        </Link>
        <span className="text-foreground/50">Datenburg · Wissen</span>
      </nav>

      <h1 className="glow mt-6 font-mono text-3xl font-bold text-phosphor sm:text-4xl">Big Data im Verkehr</h1>
      <p className="mt-3 text-lg text-foreground/90">
        Thema Verkehr und Mobilität, Bereich Informatik – hier stehen alle Antworten zum Nachlesen.
      </p>
      <ol className="mt-4 list-decimal space-y-1 pl-6 font-mono text-sm text-foreground/80">
        <li><a href="#wofuer" className="underline-offset-4 hover:underline">Wofür wird Big Data eingesetzt?</a></li>
        <li><a href="#daten" className="underline-offset-4 hover:underline">Welche Daten werden gesammelt und wie werden sie angewendet?</a></li>
        <li><a href="#vor-nachteile" className="underline-offset-4 hover:underline">Welche Vor- und Nachteile gibt es?</a></li>
      </ol>

      <Section id="was" title="Was ist Big Data?">
        <p>
          Big Data sind Datenmengen, die so groß, so schnell und so unterschiedlich sind, dass man sie nicht mehr von Hand
          oder mit einfachen Programmen auswerten kann. Oft beschreibt man das mit den <strong>3 V</strong>:
        </p>
        <ul className="grid gap-3 sm:grid-cols-3">
          <li className="rounded-lg border border-foreground/15 bg-black/30 p-3"><strong className="text-phosphor">Volume</strong> – riesige Menge: Millionen Fahrzeuge und Handys senden ständig Daten.</li>
          <li className="rounded-lg border border-foreground/15 bg-black/30 p-3"><strong className="text-phosphor">Velocity</strong> – hohe Geschwindigkeit: Die Daten kommen in Echtzeit und müssen sofort ausgewertet werden.</li>
          <li className="rounded-lg border border-foreground/15 bg-black/30 p-3"><strong className="text-phosphor">Variety</strong> – Vielfalt: GPS-Punkte, Kamerabilder, Sensorwerte, Tickets, Wetter …</li>
        </ul>
      </Section>

      <Section id="wofuer" title="1. Wofür wird Big Data im Verkehr eingesetzt?">
        <p>Das Ziel ist fast immer: Verkehr flüssiger, sicherer, sauberer und besser planbar machen.</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {USES.map(([term, text]) => (
            <div key={term} className="rounded-lg border border-foreground/15 bg-black/30 p-3">
              <dt className="font-semibold text-white">{term}</dt>
              <dd className="mt-1 text-sm">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="daten" title="2. Welche Daten werden gesammelt – und wie werden sie angewendet?">
        <div className="overflow-x-auto rounded-lg border border-foreground/15">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-black/50 font-mono text-xs uppercase tracking-wider text-phosphor">
              <tr>
                <th className="p-3">Datenquelle</th>
                <th className="p-3">Was wird erfasst?</th>
                <th className="p-3">Wofür wird es genutzt?</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map(([icon, source, what, use]) => (
                <tr key={source} className="border-t border-foreground/10">
                  <td className="p-3 font-semibold text-white">
                    <Icon as={icon} className="mr-1 text-phosphor" /> {source}
                  </td>
                  <td className="p-3">{what}</td>
                  <td className="p-3">{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-semibold text-white">So werden die Daten angewendet:</p>
        <ol className="grid gap-3 sm:grid-cols-4">
          {PIPELINE.map(([step, text]) => (
            <li key={step} className="rounded-lg border border-phosphor/30 bg-phosphor/5 p-3">
              <div className="font-mono font-bold text-phosphor">{step}</div>
              <p className="mt-1 text-sm">{text}</p>
            </li>
          ))}
        </ol>
        <p>
          <strong className="text-white">Beispiel Stau-Anzeige:</strong> Viele Handys melden ihre Position. Daraus berechnet
          ein Server, wie schnell sich die Handys auf jeder Straße bewegen. Sind viele plötzlich langsam, wird die Straße
          auf der Karte rot – und das Navi schlägt eine Umleitung vor.
        </p>
      </Section>

      <Section id="vor-nachteile" title="3. Welche Vor- und Nachteile gibt es?">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-phosphor/40 bg-phosphor/5 p-4">
            <h3 className="font-mono font-bold text-phosphor">
              <Icon as={CircleCheck} /> Vorteile
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {PROS.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
          <div className="rounded-lg border border-alarm/40 bg-alarm/5 p-4">
            <h3 className="font-mono font-bold text-alarm">
              <Icon as={CircleX} /> Nachteile
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {CONS.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </div>
        <p>
          <strong className="text-white">Wie schützt man sich?</strong> Mit Datensparsamkeit (nur sammeln, was wirklich
          gebraucht wird), Anonymisierung, starker IT-Sicherheit und klaren Gesetzen wie der Datenschutz-Grundverordnung
          (DSGVO) und der EU-KI-Verordnung, die zum Beispiel Gesichtserkennung durch die Polizei im öffentlichen Raum
          stark einschränkt.
        </p>
        <p className="rounded-lg border border-warn/40 bg-warn/5 p-4">
          <strong className="text-warn">Fazit:</strong> Big Data macht Verkehr schneller, sauberer und sicherer. Aber nur,
          wenn Datenschutz und Sicherheit von Anfang an mitgedacht werden, vertrauen die Menschen dem System.
        </p>
      </Section>

      <Section id="quellen" title="Quellen">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {REFERENCES.map(([label, url]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-phosphor underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <div className="mt-12 mb-6">
        <Link
          href="/"
          className="inline-block rounded-md bg-phosphor px-5 py-3 font-mono font-bold uppercase tracking-wider text-black hover:brightness-110"
        >
          Zum Spiel
        </Link>
      </div>
    </main>
  );
}
