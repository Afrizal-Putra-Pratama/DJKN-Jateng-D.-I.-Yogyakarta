"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesCombined, Presentation, LockKeyhole, Home, LogOut, Search, X, Maximize, Minimize, ExternalLink, Upload, Target } from "lucide-react";
import {KanwilFooter} from "./KanwilFooter";
import { lockOtherTabs, useSessionExpiry } from "./useSessionExpiry";
import {ServicePreview} from "./ServicePreview";
import {TypedText} from "./TypedText";
import "./landing.css";

const units = [
  ["Bagian Umum", "Profil pegawai", "Demografi", "Keuangan", "BMN", "Anggaran", "TURT"],
  ["PKN", "Pengelolaan Kekayaan Negara", "PNBP", "Sertipikasi", "PSP", "ABMA/T", "Portofolio aset"],
  ["Penilaian", "Kinerja PFPP", "Progres PFPP", "Kajul KPKNL", "Kajul SIP"],
  ["Lelang", "Lelang sukarela", "Detail PL II"],
  ["KIHI", "Rekap IKU", "Capaian KPKNL", "PNBP Kanwil"],
  ["Piutang Negara", "Dalam pengembangan"],
];
const apps = [
  {id:"simoci", title:"SIMOCI", subtitle:"Capaian individu", text:"Pantau perkembangan kinerja pegawai dan tinjau capaian terhadap target.", logo:"simoci.png"},
  {id:"sidakom", title:"SIDAKOM", subtitle:"Kompetensi pegawai", text:"Telusuri katalog diklat, catat pelatihan, dan periksa pemenuhan standar kompetensi.", logo:"sidakom.svg"},
] as const;
const items = [
  ["dashboard","Dashboard", ChartNoAxesCombined], ["simoci","SIMOCI",Target],
  ["sidakom","SIDAKOM",Presentation], ["agenda","Agenda Kanwil",CalendarDays],
] as const;
type Links = Record<"simoci"|"sidakom"|"agenda",string>;
function DatePanel(){
  const [date,setDate] = useState<Date>();
  const [offset,setOffset] = useState(0);
  useEffect(()=>{
    function now(){
      const [m,d,y]=new Date().toLocaleDateString("en-US",{timeZone:"Asia/Jakarta"}).split("/").map(Number);
      setDate(new Date(y,m-1,d));
    }
    now(); const timer=setInterval(now,60000);return ()=>clearInterval(timer);
  },[]);
  if(!date) return <div className="kw-calendar"/>;
  const first=new Date(date.getFullYear(),date.getMonth()+offset,1);
  const count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  return <div className="kw-calendar">
    <div><button aria-label="Bulan sebelumnya" onClick={()=>setOffset(offset-1)}><ArrowLeft/></button>
    <strong aria-live="polite">{first.toLocaleDateString("id-ID",{month:"long",year:"numeric"})}</strong>
    <button aria-label="Bulan berikutnya" onClick={()=>setOffset(offset+1)}><ArrowRight/></button></div>
    <div className="kw-days" key={first.getTime()}>
      {"Sen Sel Rab Kam Jum Sab Min".split(" ").map(d=><b key={d}>{d}</b>)}
      {Array.from({length:count},(_,i)=><span key={i} aria-current={!offset && date.getDate()===i+1?"date":undefined} style={i===0?{gridColumnStart:(first.getDay()+6)%7+1}:undefined}>{i+1}</span>)}
    </div>
    <button onClick={()=>setOffset(0)}>Hari ini · {date.toLocaleDateString("id-ID",{dateStyle:"long"})}</button>
  </div>
}
const ids=["umum","pkn","penilaian","lelang","kihi"];
function UpdateLink({sso}:{sso:string}){
  return <a className="kw-update" href={new URL("/",sso).href} target="_blank" rel="noopener noreferrer"
    title="Update Data di tab baru" aria-label="Update Data">
    <Upload size={17} aria-hidden="true"/><span>Update Data</span>
  </a>
}
export function Landing({links,sso,opening}:{links:Links;sso:string;opening:boolean}) {
  const [term,setTerm]=useState("");
  const [active,setActive]=useState("beranda");
  const [user,setUser]=useState("");
  const [index,setIndex]=useState(0);
  const [mode,setMode]=useState<"closed"|"wait"|"login"|"denied"|"ready"|"error">("closed");
  const [error,setError]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const root=useRef<HTMLDivElement>(null);
  const task=useRef(0);
  const viewer=useRef<HTMLDivElement>(null);
  const [full,setFull]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [standalone,setStandalone]=useState(false);
  useEffect(()=>{
    const sync=()=>setFull(document.fullscreenElement===viewer.current);
    document.addEventListener("fullscreenchange",sync);
    return ()=>document.removeEventListener("fullscreenchange",sync);
  },[]);
  async function enlarge(){
    if(expanded){setExpanded(false);return}
    if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return}
    const panel=viewer.current;
    if(!panel || !document.fullscreenEnabled || !panel.requestFullscreen){setExpanded(true);return}
    try{await panel.requestFullscreen()}catch{setExpanded(true)}
  }
  function closeReport(){
    if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
    dialog.current?.close();
  }
  const [exp,setExp]=useState<number>();
  useSessionExpiry(exp,()=>{
    task.current++;
    setUser("");setExp(undefined);
    if(dialog.current?.open){
      if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
      setExpanded(false);setError("Sesi berakhir. Masukkan PIN kembali.");
      setMode("login");
    }
  });
  // While the footer rises, the sticky main is displaced from its original
  // position. Use the section offset within main for in-page navigation.
  function navigate(event:React.MouseEvent<HTMLDivElement>){
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if(!link)return;
    const section=document.getElementById(link.hash.slice(1));
    if(!section || !event.currentTarget.contains(section))return;
    event.preventDefault();
    const bar=parseFloat(getComputedStyle(event.currentTarget).getPropertyValue("--bar"));
    const top=section===event.currentTarget?0:section.offsetTop-bar;
    if(location.hash!==link.hash)window.history.pushState(null,"",link.hash);
    section.tabIndex=-1;
    section.focus({preventScroll:true});
    window.scrollTo({top,behavior:"auto"});
  }
  const endpoint=(i:number)=>"/api/reports/"+ids[i];
  useEffect(()=>{
    const node=root.current!;
    const main=node.querySelector("main")!;
    const footer=node.querySelector("footer")!;
    const resize=new ResizeObserver(()=>{
      node.style.setProperty("--content-height",main.offsetHeight+"px");
    });
    resize.observe(main);
    const sections=Array.from(node.querySelectorAll("section"));
    function scroll(){
      node.classList.toggle("scrolled",scrollY>28);
      const progress=Math.max(0,Math.min(1,(innerHeight-footer.getBoundingClientRect().top)/innerHeight));
      node.style.setProperty("--lift",String(progress));
      node.style.setProperty("--shift", Math.min(scrollY*0.14,115)+"px");
      const mobile=innerWidth<=920;
      const top=mobile?68:74;
      const bottom=innerHeight-(mobile?68:0);
      const edge=Math.max(1,Math.min(220,(bottom-top)*.34));
      let current="beranda";
      for(const section of sections){
        const bounds=section.getBoundingClientRect();
        if(bounds.top<=innerHeight*.42)current=section.id;
        const visible=Math.min(bounds.bottom-top,bottom-bounds.top);
        const fade=Math.max(0,Math.min(1,1-visible/edge));
        section.style.setProperty("--edge-blur",(fade*15).toFixed(1)+"px");
        section.style.setProperty("--edge-opacity",String(1-fade*.74));
        section.classList.toggle("waiting",visible<=0);
        if(visible<=0)section.classList.remove("typing");
        else if(visible>=Math.min(edge*.68,bounds.height*.38))section.classList.add("typing");
      }
      setActive(current);
    }
    async function session(){
      const current=task.current;
      const res=await fetch("/api/auth/me",{cache:"no-store"}).catch(()=>null);
      const data=res?.ok?(await res.json()).user:null;
      if(current!==task.current)return;
      const who=data?.label;
      setExp(data?.exp);
      setUser(who||"");
      if(!who && dialog.current?.classList.contains("report"))dialog.current.close();
    }
    const params=new URLSearchParams(location.search);
    const requested=ids.indexOf(params.get("laporan")||params.get("buka")||"");
    if(requested>=0){
      node.style.setProperty("--content-height",main.offsetHeight+"px");
      const dashboard=document.getElementById("dashboard")!;
      window.scrollTo({top:dashboard.offsetTop-parseFloat(getComputedStyle(node).getPropertyValue("--bar")),behavior:"instant"});
    }
    node.classList.add("mounted");
    scroll();
    let mounted=true;
    void session().then(()=>{
      if(mounted && requested>=0){
        setStandalone(params.has("laporan"));
        const issue=params.get("error");
        if(params.has("buka") || issue){
          history.replaceState(null,"",params.has("laporan")?"/?laporan="+ids[requested]:"/#dashboard");
          if(!issue)lockOtherTabs();
        }
        void show(requested).then(()=>{
          if(issue)setError(issue==="pin"?"PIN akses tidak sesuai.":issue==="locked"?"Terlalu banyak percobaan. Tunggu 15 menit.":"Login gagal. Silakan coba lagi.");
        });
      }
    });
    window.addEventListener("resize",scroll);
    window.addEventListener("scroll",scroll,{passive:true});
    window.addEventListener("pageshow",session);
    return ()=>{mounted=false;resize.disconnect();window.removeEventListener("resize",scroll);window.removeEventListener("scroll",scroll);window.removeEventListener("pageshow",session)}
  },[]);
  async function show(i:number){
    const id=++task.current;
    setIndex(i);setMode("wait");setError("");
    if(!dialog.current?.open)dialog.current?.showModal();
    const res=await fetch(endpoint(i),{method:"HEAD",cache:"no-store"}).catch(()=>null);
    if(id!==task.current)return;
    if(res?.status===401){setUser("");setExp(undefined)}
    if(res?.ok){setExp(Number(res.headers.get("X-Session-Exp")))}
    setMode(res?.ok?"ready":res?.status===401?"login":res?.status===403?"denied":"error");
  }
  async function login(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    setError("");
    const submit=form.querySelector("button")!;
    submit.disabled=true;
    try{
      const res=await fetch("/api/auth/login?unit="+ids[index]+(standalone?"&tab":""),{method:"POST"});
      if(!res.ok)throw Error();
      const {challenge}=await res.json();
      if(!form.isConnected)return;
      (form.elements.namedItem("challenge") as HTMLInputElement).value=challenge;
      form.submit();
    }catch{submit.disabled=false;setError("Gagal memulai login. Silakan coba lagi.")}
  }
  async function logout(){
    const res=await fetch("/api/auth/logout",{method:"POST"}).catch(()=>null);
    if(!res?.ok){window.alert("Gagal keluar. Periksa koneksi dan coba lagi.");return}
    lockOtherTabs();setExp(undefined);setUser("");
    dialog.current?.close();
    const form=document.createElement("form");
    form.method="POST";form.action=sso;
    const field=document.createElement("input");
    field.type="hidden";field.name="logout";field.value="1";
    form.append(field);document.body.append(form);form.submit();
  }
  const results=units.map((unit,i)=>({unit,i})).filter(({unit})=>unit.join(" ").toLowerCase().includes(term.trim().toLowerCase()));
  return <div className="kw" ref={root} id="beranda" onClick={navigate}>
    {opening&&<div className="kw-opening" role="status">Memeriksa akses…</div>}
    <header>
      <a className="kw-brand" href="#beranda" aria-label="Beranda Kanwil">
        <img src="/kanwil/kemenkeu.png" alt="Kementerian Keuangan"/>
        <img src="/kanwil/regional.png" alt="Kanwil DJKN"/>
      </a>
      <nav aria-label="Layanan">
        <a className="kw-home" href="#beranda" aria-current={active==="beranda"?"location":undefined}><Home/>Beranda</a>
        {items.map(([id,title,Icon])=><a key={id} href={"#"+id} aria-current={active===id?"location":undefined}><Icon/>{id==="agenda"?"Agenda":title}</a>)}
      </nav>
      {user&&<div className="kw-session"><UpdateLink sso={sso}/><button className="kw-out" title="Keluar" onClick={logout} aria-label={"Keluar dari sesi "+user}><LogOut size={17}/><span>Keluar</span></button></div>}
    </header>
    <main>
      <div className="kw-hero">
        <div className="kw-photo"/><img aria-hidden="true" className="kw-sun" alt="" src="/kanwil/sun.png"/>
        <div className="kw-intro">
          <p><TypedText text="Kantor Wilayah" interval={27}/></p>
          <h1><TypedText text="Direktorat Jenderal" delay={380} interval={42}/><br/><TypedText text="Kekayaan Negara" delay={1150} interval={42}/></h1>
          <p><TypedText text="Jawa Tengah dan D.I. Yogyakarta" delay={1720} interval={23}/></p>
        </div>
        <a className="kw-down" href="#dashboard">Jelajahi layanan <ArrowDown size={18}/></a>
      </div>
      <section id="dashboard" className="kw-reveal">
        <div className="kw-heading"><h2><TypedText interval={63} text="Dashboard"/></h2>
          <label><Search size={20}/><input type="search" aria-label="Cari bidang atau topik" placeholder="Cari bidang atau topik" value={term} onChange={e=>setTerm(e.target.value)}/></label>
        </div>
        {results.map(({unit,i})=><button className="kw-unit" key={i} disabled={i===5} onClick={()=>show(i)}>
          <b>{unit[0]}</b><span>{unit.slice(1).join("  ·  ")}</span>
          {i!==5&&(user?<ArrowRight/>:<LockKeyhole size={18}/>)}
        </button>)}
        {!results.length&&<p role="status">Tidak ada hasil. <button onClick={()=>setTerm("")}>Tampilkan semua bidang</button></p>}
      </section>
      {apps.map(app=><section key={app.id} className="kw-app kw-reveal" id={app.id}>
        <div><h2><TypedText interval={63} text={app.title}/></h2><p><TypedText text={app.text} delay={490} interval={16}/></p>
          <a className="kw-btn" href={links[app.id]} target="_blank" rel="noopener noreferrer">Buka {app.title}<ArrowUpRight size={18}/></a></div>
        <a className="kw-art" href={links[app.id]} target="_blank" rel="noopener noreferrer" aria-label={"Buka aplikasi "+app.title}>
          <img className="kw-ring" src={"/kanwil/"+app.id+"-ring.png"} alt=""/><img className="kw-dots" src={"/kanwil/"+app.id+"-dots.png"} alt=""/><img className="kw-product" src={"/kanwil/"+app.logo} alt=""/>
        </a>
      </section>)}
      <section className="kw-app kw-reveal" id="agenda">
        <div><h2><TypedText interval={63} text="Agenda Kanwil"/></h2><p><TypedText text="Lihat waktu, tempat, dan rincian kegiatan pimpinan di aplikasi Agenda Kanwil." delay={490} interval={16}/></p><a className="kw-btn" href={links.agenda || undefined} hidden={!links.agenda} target="_blank" rel="noopener noreferrer">Buka agenda <ArrowUpRight size={18}/></a></div>
        <div className="kw-date"><img className="kw-orbit" src="/kanwil/orbit.png" alt=""/><DatePanel/></div>
      </section>
    </main>
    <KanwilFooter/>
    <ServicePreview/>
    <dialog ref={dialog} className={mode==="ready"?"report"+(expanded||standalone?" expanded":""):""}
      aria-label={"Dashboard "+units[index][0]}
      onCancel={event=>{if(expanded){event.preventDefault();setExpanded(false)}}}
      onClose={()=>{
        task.current++;setMode("closed");setExpanded(false);
        if(standalone){
          setStandalone(false);
          window.history.replaceState(null,"","/#dashboard");
          document.getElementById("dashboard")?.scrollIntoView();
        }
      }}>
      <div className="kw-viewer" ref={viewer}>
        <div className="kw-tools">
          <div className="kw-report-title"><span>Dashboard</span><b>{units[index][0]}</b></div>
          {mode==="ready"&&<>
            {user&&<UpdateLink sso={sso}/>}
            {!standalone&&<a href={"/?laporan="+ids[index]} target="_blank" rel="noopener noreferrer" title="Buka di tab baru" aria-label="Buka di tab baru"><ExternalLink/></a>}
            <button aria-label={full||expanded?"Kecilkan":"Layar penuh"} title={full||expanded?"Kecilkan":"Layar penuh"} onClick={enlarge}>
              {full||expanded?<Minimize/>:<Maximize/>}
            </button>
          </>}
          <button aria-label="Tutup" title="Tutup" onClick={closeReport}><X/></button>
        </div>
        {mode==="ready"?<div className="kw-frame">
          <iframe src={endpoint(index)} title={units[index][0]} allowFullScreen referrerPolicy="no-referrer"/>
        </div>:
        <div className="kw-info">
          {mode==="login"&&<form onSubmit={login} method="post" action={sso}>
            <input type="hidden" name="challenge"/>
            <label>PIN akses dashboard<input autoFocus type="password" name="pin" minLength={4} maxLength={64} required autoComplete="off" placeholder="Masukkan PIN" aria-describedby="pin-help"/></label>
            {error&&<div role="alert">{error}</div>}
            <p id="pin-help" className="kw-duration"><LockKeyhole size={15}/>Sesi berlaku 30 menit sejak masuk.</p>
            <button className="kw-btn">Buka dashboard <ArrowRight size={18}/></button></form>}
          {mode==="wait"&&<span role="status">Memeriksa akses…</span>}
          {mode==="denied"&&<>Sesi ini tidak memiliki akses ke laporan tersebut.<button className="kw-btn" onClick={logout}>Gunakan PIN lain</button></>}
          {mode==="error"&&<>Laporan belum tersedia.<button className="kw-btn" onClick={()=>show(index)}>Coba lagi</button></>}
        </div>}
      </div>
    </dialog>
  </div>
}
