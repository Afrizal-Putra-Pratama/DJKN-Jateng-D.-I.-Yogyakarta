import { Landing } from "@/components/Landing";

export const metadata = {
  title: "Portal Kanwil DJKN | Jawa Tengah dan D.I. Yogyakarta",
  description: "Dashboard kinerja, SIMOCI, SIDAKOM dan Agenda Kanwil DJKN Jawa Tengah dan D.I. Yogyakarta.",
};

function published(url?: string) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : "";
  } catch {
    return "";
  }
}

export default function Home() {
  return <Landing links={{
    simoci: published(process.env.PORTAL_SIMOCI_URL ?? "https://simoci.vercel.app/"),
    sidakom: published(process.env.PORTAL_SIDAKOM_URL ?? "https://sidakom.vercel.app/"),
    agenda: published(process.env.PORTAL_AGENDA_URL),
  }} />;
}
