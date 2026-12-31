type Props = { text:string; delay?:number; interval?:number };

// Reserve the full line from the start so the next element never jumps.
export function TypedText({text,delay=100,interval=35}:Props){
  return <span className="kw-words">
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{Array.from(text).map((letter,i)=>
      letter===" " ? " " :
        <span className="kw-letter" key={i} style={{animationDelay:(delay+i*interval)+"ms"}}>{letter}</span>
    )}</span>
  </span>
}
