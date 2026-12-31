import { ArrowUp, ArrowUpRight } from "lucide-react";
const SOCIAL_LINKS: {
  id: 'youtube' | 'instagram' | 'facebook' | 'x';
  label: string;
  href: string;
}[] = [
  { id: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@djknjatengdiy' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/djknjatengdiy/' },
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/djknjatengdiy/' },
  { id: 'x', label: 'X', href: 'https://x.com/djknjatengdiy' },
];

function SocialIcon({
  id,
}: {
  id: 'youtube' | 'instagram' | 'facebook' | 'x';
}) {
  switch (id) {
    case 'youtube':
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-current"
          aria-hidden="true"
        >
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-none stroke-current"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-current"
          aria-hidden="true"
        >
          <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.7V22h3.4Z" />
        </svg>
      );
    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 fill-current"
          aria-hidden="true"
        >
          <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.2-8.3L1 2h6.3l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
        </svg>
      );
  }
}

export function KanwilFooter(){
  return <footer>
    <div className="kw-sign">
      <h3>Kanwil DJKN Jawa Tengah<br/>dan D.I. Yogyakarta</h3>
      <div className="kw-social">{SOCIAL_LINKS.map(s=><a key={s.id} target="_blank" rel="noopener noreferrer" aria-label={s.label} href={s.href}><SocialIcon id={s.id}/></a>)}</div>
    </div>
    <div className="kw-mark" aria-hidden="true">DJKN</div>
    <div className="kw-footgrid">
      <div className="kw-address">
        <a className="kw-brand" href="#beranda" aria-label="Beranda Kanwil"><img src="/kanwil/kemenkeu.png" alt="Kementerian Keuangan"/><img src="/kanwil/regional.png" alt="Kanwil DJKN Jawa Tengah dan D.I. Yogyakarta"/></a>
        <address>Jl. Imam Bonjol No. 1D, Dadapsari,<br/>Semarang Utara, Jawa Tengah 50173</address>
        <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=Kanwil+DJKN+Jawa+Tengah+dan+DI+Yogyakarta+Semarang">Lihat peta <ArrowUpRight size={14}/></a>
      </div>
      <div><b>Layanan</b><a href="#dashboard">Dashboard</a><a href="#agenda">Agenda Kanwil</a></div>
      <div><b>Pegawai</b><a href="#simoci">SIMOCI</a><a href="#sidakom">SIDAKOM</a></div>
      <a className="kw-top" href="#beranda" aria-label="Kembali ke atas"><ArrowUp size={21}/></a>
    </div>
    <div className="kw-credit">
      <span>© {new Date().getFullYear()} Kanwil DJKN Jateng dan DIY</span>
      <span><a href="https://afri-portfolio.vercel.app/" target="_blank" rel="noopener noreferrer"><strong>Afrizal Putra Pratama</strong></a> <em>Application Developer — MagangHub</em></span>
    </div>
  </footer>
}
