"use client";

import {useEffect, useRef} from "react";

// Share only a lock signal between tabs, never the PIN or bearer cookie.
const channel = "kanwil:lock";
export function lockOtherTabs(){
  if(typeof BroadcastChannel==="undefined")return;
  const bus=new BroadcastChannel(channel);
  bus.postMessage("lock");
  bus.close();
}

export function useSessionExpiry(exp:number|undefined, onLock:()=>void){
  const lock=useRef(onLock);
  useEffect(()=>{lock.current=onLock},[onLock]);
  useEffect(()=>{
    if(!exp)return;
    let disposed=false;
    let timer:number;
    const deadline=exp*1000;
    function expire(){
      if(disposed)return;
      disposed=true;
      window.clearTimeout(timer);
      lock.current();
    }
    function check(){
      if(disposed)return;
      window.clearTimeout(timer);
      const left=deadline-Date.now();
      if(left<=0)expire();
      else timer=window.setTimeout(check,Math.min(left,1800000));
    }
    function resume(event:PageTransitionEvent){
      if(event.persisted)window.location.reload();
      else check();
    }
    const bus=typeof BroadcastChannel!=="undefined"?new BroadcastChannel(channel):null;
    if(bus)bus.onmessage=expire;
    check();
    document.addEventListener("visibilitychange",check);
    window.addEventListener("focus",check);
    window.addEventListener("pageshow",resume);
    return ()=>{
      disposed=true;
      window.clearTimeout(timer);
      bus?.close();
      window.removeEventListener("focus",check);
      window.removeEventListener("pageshow",resume);
      document.removeEventListener("visibilitychange",check);
    }
  },[exp])
}
