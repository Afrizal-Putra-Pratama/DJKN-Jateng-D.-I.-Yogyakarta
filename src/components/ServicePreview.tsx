"use client";

import {useEffect, useRef} from "react";

import {TypedText} from "./TypedText";

const services=[
  ["simoci","SIMOCI","Monitoring capaian individu"],
  ["sidakom","SIDAKOM","Data kompetensi dan pelatihan"],
  ["agenda","Agenda Kanwil","Contoh tampilan agenda pimpinan"],
] as const;
export function ServicePreview(){
  const preview=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const box=preview.current!;
    const scope=box.parentElement!;
    const desktop=matchMedia("(hover: hover) and (pointer: fine) and (min-width: 921px) and (prefers-reduced-motion: no-preference)");
    let frame=0;
    let active="";
    let x=0,y=0;
    function hide(){
      active="";
      box.removeAttribute("data-preview");
      cancelAnimationFrame(frame);
    }
    function move(event:PointerEvent){
      const target=event.target as Element;
      const app=target.closest<HTMLElement>(".kw-app");
      if(!desktop.matches || event.pointerType!=="mouse" || !app || target.closest("button,.kw-btn") || event.buttons){
        hide();return;
      }
      const first=!active;
      if(app.id!==active)box.dataset.preview=app.id;
      const w=box.offsetWidth,h=box.offsetHeight;
      x=event.clientX+(event.clientX+w+32<innerWidth?24:-w-24);
      const limit=innerHeight-h-16;
      y=Math.max(Math.min(92,limit),Math.min(limit,event.clientY-h*.55));
      active=app.id;
      cancelAnimationFrame(frame);
      const position=()=>{box.style.transform="translate3d("+x+"px,"+y+"px,0)"};
      if(first){
        box.style.transition="none";
        position();
      }else{
        box.style.removeProperty("transition");
        frame=requestAnimationFrame(position);
      }
    }
    scope.addEventListener("pointermove",move);
    scope.addEventListener("pointerleave",hide);
    scope.addEventListener("pointerdown",hide);
    scope.addEventListener("click",hide);
    window.addEventListener("scroll",hide,{passive:true});
    window.addEventListener("blur",hide);
    return ()=>{
      hide();
      scope.removeEventListener("pointermove",move);
      scope.removeEventListener("pointerleave",hide);
      scope.removeEventListener("pointerdown",hide);
      scope.removeEventListener("click",hide);
      window.removeEventListener("scroll",hide);
      window.removeEventListener("blur",hide);
    }
  },[]);
  return <div className="kw-preview" ref={preview} aria-hidden="true">
    <i/><i/><i/><i/>
    {services.map(([id,title,description])=><div key={id} className={"peek-"+id}>
      <img src={"/kanwil/"+id+".jpg"} alt="" width="800" height="500" loading="lazy"/>
      <div className="kw-caption">
        <strong><TypedText text={title} interval={42} delay={60}/></strong>
        <TypedText text={description} interval={19} delay={250}/>
      </div>
    </div>)}
  </div>
}
