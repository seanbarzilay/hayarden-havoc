// Keep the graph alive across a lock screen, call, or app switch. Some
// browsers only honor resume inside a fresh user activation. Never wait for
// an older resume promise: it can stay pending until that very activation.
export function gameAudioSession(context, setSilent, page=document, host=window) {
  let muted=false, away=page.hidden, previousType, primed=false;
  function route(active) {
    // iOS can route Web Audio as ambient audio. Claim media playback only
    // during audible gameplay, and release it on mute or backgrounding.
    if(!host.navigator.maxTouchPoints&&!host.matchMedia?.("(pointer: coarse)").matches)return;
    try {
      const session=host.navigator.audioSession;
      if(!session)return;
      if(active && previousType===undefined && session.type!=="playback"){
        const type=session.type;
        session.type="playback";
        previousType=type;
      }else if(!active && previousType!==undefined){
        if(session.type==="playback")session.type=previousType;
        previousType=undefined;
      }
    }catch{
      // Embedded browsers may expose a read-only audio session.
    }
  }
  function wake(){
    if(away||muted||page.hidden||context.state==="closed")return;
    if(context.state==="running"&&primed)return;
    route(true);
    if(context.state!=="running"){
      // A failed attempt is retried on the next gesture, never in a timer.
      context.resume().catch(()=>{});
    }
    if(!primed||context.state==="suspended"){
      const pulse=context.createBufferSource();
      pulse.buffer=context.createBuffer(1,1,context.sampleRate);
      pulse.connect(context.destination);
      pulse.onended=()=>pulse.disconnect();
      pulse.start();
      primed=true;
    }
  }
  function sync(){
    const silent=muted||away||page.hidden;
    route(!silent);
    setSilent(silent);
    if(!silent)wake();
  }
  function visibility(event){
    away=event.type==="pagehide"||page.hidden;
    sync();
  }
  // Touch controls prevent the compatibility click on several browsers.
  // Listen in capture so the control can play its effect in the same turn.
  for(const type of ["pointerdown","touchend","pointerup","keydown","click"]){
    page.addEventListener(type,wake,{capture:true,passive:true});
  }
  page.addEventListener("visibilitychange",visibility);
  host.addEventListener("pageshow",visibility);
  host.addEventListener("pagehide",visibility);
  host.addEventListener("focus",wake);
  context.addEventListener("statechange",()=>{
    if(context.state==="interrupted")wake();
  });
  return {wake, mute(value){muted=value;sync();}};
}
