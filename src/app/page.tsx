import { Landing } from "@/components/Landing";

export const metadata = {
  title: "DJKN Jateng & D. I. Yogyakarta",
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

export default async function Home({searchParams}:{searchParams:Promise<{buka?:string;laporan?:string}>}) {
  const {buka,laporan}=await searchParams;
  return <Landing opening={Boolean(buka || laporan)} sso={process.env.VERCEL ? "https://dashboardup-beta.vercel.app/api/kanwil" : "http://127.0.0.1:3211/api/kanwil"} links={{
    simoci: published(process.env.PORTAL_SIMOCI_URL ?? "https://simoci.vercel.app/"),
    sidakom: published(process.env.PORTAL_SIDAKOM_URL ?? "https://sidakom.vercel.app/"),
    agenda: published(process.env.PORTAL_AGENDA_URL),
  }} />;
}
