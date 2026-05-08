import { useState, useEffect, useRef, useCallback } from "react";

const PALETTE = {
  blue:   { bg:"#E6F1FB", border:"#185FA5", text:"#0C447C", badge:"#185FA5", light:"#B5D4F4", dark:"#042C53" },
  teal:   { bg:"#E1F5EE", border:"#0F6E56", text:"#085041", badge:"#0F6E56", light:"#9FE1CB", dark:"#04342C" },
  purple: { bg:"#EEEDFE", border:"#534AB7", text:"#3C3489", badge:"#534AB7", light:"#CECBF6", dark:"#26215C" },
  amber:  { bg:"#FAEEDA", border:"#854F0B", text:"#633806", badge:"#BA7517", light:"#FAC775", dark:"#412402" },
  coral:  { bg:"#FAECE7", border:"#993C1D", text:"#712B13", badge:"#D85A30", light:"#F5C4B3", dark:"#4A1B0C" },
  pink:   { bg:"#FBEAF0", border:"#993556", text:"#72243E", badge:"#D4537E", light:"#F4C0D1", dark:"#4B1528" },
  green:  { bg:"#EAF3DE", border:"#3B6D11", text:"#27500A", badge:"#3B6D11", light:"#C0DD97", dark:"#173404" },
};

// ── TTS ───────────────────────────────────────────────────────────────────────
function useTTS() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => { setSupported("speechSynthesis" in window); return () => window.speechSynthesis?.cancel(); }, []);
  const speak = useCallback((text) => {
    if (!supported || !enabled) return;
    window.speechSynthesis.cancel();
    const cleanMap = {"÷":" divided by ","×":" times ","−":" minus ","√":" square root of "};
    const clean = text.replace(/[÷×−√]/g, s => cleanMap[s] || s)
      .replace(/[²³]/g, s => s==="²"?" squared":" cubed")
      .replace(/θ/g," theta ").replace(/π/g," pi ")
      .replace(/[₁₂]/g, s => s==="₁"?" 1":" 2")
      .replace(/[()]/g," ").replace(/\s+/g," ").trim();
    const utt = new SpeechSynthesisUtterance(clean);
    utt.rate = 0.88;
    utt.onstart = () => setSpeaking(true);
    utt.onend = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, [supported, enabled]);
  const stop = useCallback(() => { window.speechSynthesis?.cancel(); setSpeaking(false); }, []);
  const toggle = useCallback(() => { if (speaking) stop(); setEnabled(e => !e); }, [speaking, stop]);
  return { speak, stop, speaking, supported, enabled, toggle };
}

function SpeakBtn({ text, tts, c }) {
  if (!tts.supported || !tts.enabled) return null;
  return (
    <button onClick={() => tts.speak(text)} title="Read aloud"
      style={{ background:"none", border:"none", cursor:"pointer", padding:"2px 4px", fontSize:14,
        color: c?.badge || "#534AB7", opacity:0.7, flexShrink:0, lineHeight:1 }}>🔊</button>
  );
}

const fade = show => ({ opacity: show ? 1 : 0, transition:"opacity 0.35s ease" });

// ── SVG DIAGRAMS ──────────────────────────────────────────────────────────────
function RightTriangleDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 300 200" style={{width:"100%",maxWidth:300,display:"block",margin:"0 auto"}}>
      <polygon points="40,160 240,160 240,40" fill="#E6F1FB" stroke="#185FA5" strokeWidth="2" style={fade(s>=0)}/>
      <rect x="228" y="148" width="12" height="12" fill="none" stroke="#185FA5" strokeWidth="1.5" style={fade(s>=0)}/>
      <text x="105" y="84" fontSize="12" fill="#D85A30" fontWeight="500" transform="rotate(-27,105,84)" style={fade(s>=0)}>hypotenuse (c)</text>
      <text x="247" y="108" fontSize="11" fill="#0F6E56" fontWeight="500" style={fade(s>=1)}>opposite (a)</text>
      <text x="108" y="178" fontSize="11" fill="#534AB7" fontWeight="500" style={fade(s>=1)}>adjacent (b)</text>
      <path d="M 68,160 A 28,28 0 0,1 56,137" fill="none" stroke="#BA7517" strokeWidth="2" style={fade(s>=2)}/>
      <text x="72" y="153" fontSize="13" fill="#BA7517" fontWeight="600" style={fade(s>=2)}>θ</text>
      <text x="18" y="24" fontSize="11" fill="#D85A30" fontWeight="500" style={fade(s>=3)}>sin θ = opp/hyp</text>
      <text x="18" y="40" fontSize="11" fill="#0F6E56" fontWeight="500" style={fade(s>=3)}>cos θ = adj/hyp</text>
      <text x="18" y="56" fontSize="11" fill="#534AB7" fontWeight="500" style={fade(s>=3)}>tan θ = opp/adj</text>
    </svg>
  );
}

function SineRuleDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 300 190" style={{width:"100%",maxWidth:300,display:"block",margin:"0 auto"}}>
      <polygon points="50,160 250,160 160,40" fill="#E1F5EE" stroke="#0F6E56" strokeWidth="2" style={fade(s>=0)}/>
      <text x="30" y="175" fontSize="13" fill="#0F6E56" fontWeight="600" style={fade(s>=0)}>A</text>
      <text x="254" y="175" fontSize="13" fill="#0F6E56" fontWeight="600" style={fade(s>=0)}>B</text>
      <text x="154" y="32" fontSize="13" fill="#0F6E56" fontWeight="600" style={fade(s>=0)}>C</text>
      <text x="136" y="178" fontSize="11" fill="#534AB7" fontWeight="500" style={fade(s>=1)}>c (AB)</text>
      <text x="88" y="94" fontSize="11" fill="#D85A30" fontWeight="500" style={fade(s>=1)}>b (AC)</text>
      <text x="208" y="94" fontSize="11" fill="#BA7517" fontWeight="500" style={fade(s>=1)}>a (BC)</text>
      <text x="38" y="26" fontSize="12" fill="#085041" fontWeight="500" style={fade(s>=2)}>a/sin A = b/sin B = c/sin C</text>
    </svg>
  );
}

function RadianDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 280 200" style={{width:"100%",maxWidth:280,display:"block",margin:"0 auto"}}>
      <circle cx="140" cy="110" r="80" fill="none" stroke="#534AB7" strokeWidth="2" style={fade(s>=0)}/>
      <line x1="140" y1="110" x2="220" y2="110" stroke="#185FA5" strokeWidth="2.5" style={fade(s>=0)}/>
      <text x="170" y="126" fontSize="12" fill="#185FA5" fontWeight="500" style={fade(s>=0)}>r</text>
      <path d="M 220,110 A 80,80 0 0,1 183,57" fill="none" stroke="#D85A30" strokeWidth="3" style={fade(s>=1)}/>
      <line x1="140" y1="110" x2="183" y2="57" stroke="#185FA5" strokeWidth="2.5" style={fade(s>=1)}/>
      <text x="222" y="85" fontSize="12" fill="#D85A30" fontWeight="600" style={fade(s>=1)}>arc = r</text>
      <path d="M 175,110 A 35,35 0 0,1 161,81" fill="none" stroke="#BA7517" strokeWidth="1.5" style={fade(s>=2)}/>
      <text x="182" y="107" fontSize="13" fill="#BA7517" fontWeight="600" style={fade(s>=2)}>1 rad</text>
      <text x="20" y="22" fontSize="11" fill="#3C3489" fontWeight="500" style={fade(s>=3)}>360° = 2π rad</text>
      <text x="20" y="38" fontSize="11" fill="#3C3489" style={fade(s>=3)}>180° = π rad</text>
      <text x="20" y="54" fontSize="11" fill="#3C3489" style={fade(s>=3)}>1° = π/180 rad</text>
    </svg>
  );
}

function UnitCircleDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 280 240" style={{width:"100%",maxWidth:280,display:"block",margin:"0 auto"}}>
      <line x1="20" y1="120" x2="260" y2="120" stroke="#ccc" strokeWidth="1.5" style={fade(s>=0)}/>
      <line x1="140" y1="10" x2="140" y2="230" stroke="#ccc" strokeWidth="1.5" style={fade(s>=0)}/>
      <circle cx="140" cy="120" r="90" fill="none" stroke="#534AB7" strokeWidth="2" style={fade(s>=0)}/>
      <text x="235" y="135" fontSize="11" fill="#aaa" style={fade(s>=0)}>x</text>
      <text x="145" y="16" fontSize="11" fill="#aaa" style={fade(s>=0)}>y</text>
      <line x1="140" y1="120" x2="185" y2="42" stroke="#185FA5" strokeWidth="2" style={fade(s>=1)}/>
      <circle cx="185" cy="42" r="5" fill="#D85A30" style={fade(s>=1)}/>
      <line x1="185" y1="42" x2="185" y2="120" stroke="#0F6E56" strokeWidth="1.5" strokeDasharray="4,3" style={fade(s>=2)}/>
      <line x1="140" y1="120" x2="185" y2="120" stroke="#BA7517" strokeWidth="1.5" strokeDasharray="4,3" style={fade(s>=2)}/>
      <text x="190" y="85" fontSize="12" fill="#0F6E56" fontWeight="500" style={fade(s>=2)}>sin θ</text>
      <text x="152" y="136" fontSize="12" fill="#BA7517" fontWeight="500" style={fade(s>=2)}>cos θ</text>
      <text x="188" y="38" fontSize="11" fill="#993C1D" fontWeight="500" style={fade(s>=1)}>(cos θ, sin θ)</text>
      <path d="M 165,120 A 25,25 0 0,1 152,97" fill="none" stroke="#534AB7" strokeWidth="1.5" style={fade(s>=1)}/>
      <text x="168" y="112" fontSize="12" fill="#3C3489" fontWeight="600" style={fade(s>=1)}>θ</text>
      <text x="158" y="75" fontSize="10" fill="#aaa" style={fade(s>=3)}>Q1: all+</text>
      <text x="62" y="75" fontSize="10" fill="#aaa" style={fade(s>=3)}>Q2: sin+</text>
      <text x="62" y="170" fontSize="10" fill="#aaa" style={fade(s>=3)}>Q3: tan+</text>
      <text x="155" y="170" fontSize="10" fill="#aaa" style={fade(s>=3)}>Q4: cos+</text>
    </svg>
  );
}

function DerivativeDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 300 200" style={{width:"100%",maxWidth:300,display:"block",margin:"0 auto"}}>
      <line x1="30" y1="10" x2="30" y2="175" stroke="#ccc" strokeWidth="1.5" style={fade(s>=0)}/>
      <line x1="10" y1="175" x2="285" y2="175" stroke="#ccc" strokeWidth="1.5" style={fade(s>=0)}/>
      <path d="M 30,175 Q 90,165 130,125 Q 170,85 240,20" fill="none" stroke="#534AB7" strokeWidth="2.5" style={fade(s>=0)}/>
      <text x="242" y="18" fontSize="12" fill="#3C3489" fontWeight="500" style={fade(s>=0)}>y=f(x)</text>
      <circle cx="100" cy="148" r="5" fill="#185FA5" style={fade(s>=1)}/>
      <circle cx="200" cy="68" r="5" fill="#185FA5" style={fade(s>=1)}/>
      <line x1="60" y1="175" x2="240" y2="35" stroke="#D85A30" strokeWidth="1.5" strokeDasharray="5,3" style={fade(s>=1)}/>
      <text x="70" y="30" fontSize="11" fill="#993C1D" style={fade(s>=1)}>secant</text>
      <line x1="60" y1="170" x2="200" y2="100" stroke="#0F6E56" strokeWidth="2" style={fade(s>=2)}/>
      <circle cx="130" cy="135" r="5" fill="#D85A30" stroke="#fff" strokeWidth="2" style={fade(s>=2)}/>
      <text x="205" y="97" fontSize="11" fill="#085041" fontWeight="500" style={fade(s>=2)}>tangent</text>
      <text x="40" y="58" fontSize="12" fill="#085041" fontWeight="500" style={fade(s>=3)}>gradient = f'(x)</text>
    </svg>
  );
}

function DifferentiateDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 300 155" style={{width:"100%",maxWidth:300,display:"block",margin:"0 auto"}}>
      <rect x="20" y="16" width="260" height="46" rx="8" fill="#EEEDFE" stroke="#534AB7" strokeWidth="1.5" style={fade(s>=0)}/>
      <text x="40" y="46" fontSize="16" fill="#3C3489" fontWeight="500" style={fade(s>=0)}>f(x) = xⁿ</text>
      <text x="168" y="46" fontSize="14" fill="#3C3489" style={fade(s>=0)}>→</text>
      <text x="188" y="46" fontSize="16" fill="#D85A30" fontWeight="500" style={fade(s>=0)}>f'(x) = nxⁿ⁻¹</text>
      <text x="20" y="96" fontSize="13" fill="#085041" style={fade(s>=1)}>x³ → 3x²</text>
      <text x="110" y="96" fontSize="13" fill="#085041" style={fade(s>=2)}>x⁵ → 5x⁴</text>
      <text x="200" y="96" fontSize="13" fill="#085041" style={fade(s>=3)}>5x² → 10x</text>
      <text x="20" y="120" fontSize="13" fill="#085041" style={fade(s>=4)}>3x → 3</text>
      <text x="110" y="120" fontSize="13" fill="#085041" style={fade(s>=4)}>7 → 0</text>
    </svg>
  );
}

function SectorDiagram({ step }) {
  const s = step;
  return (
    <svg viewBox="0 0 260 200" style={{width:"100%",maxWidth:260,display:"block",margin:"0 auto"}}>
      <path d="M 130,130 L 220,130 A 90,90 0 0,1 175,52 Z" fill="#FAEEDA" stroke="#BA7517" strokeWidth="2" style={fade(s>=0)}/>
      <circle cx="130" cy="130" r="3" fill="#BA7517" style={fade(s>=0)}/>
      <line x1="130" y1="130" x2="220" y2="130" stroke="#185FA5" strokeWidth="2" style={fade(s>=0)}/>
      <line x1="130" y1="130" x2="175" y2="52" stroke="#185FA5" strokeWidth="2" style={fade(s>=0)}/>
      <text x="168" y="145" fontSize="12" fill="#185FA5" fontWeight="500" style={fade(s>=0)}>r</text>
      <text x="136" y="85" fontSize="12" fill="#185FA5" fontWeight="500" style={fade(s>=0)}>r</text>
      <path d="M 220,130 A 90,90 0 0,1 175,52" fill="none" stroke="#D85A30" strokeWidth="3" style={fade(s>=1)}/>
      <text x="220" y="90" fontSize="12" fill="#D85A30" fontWeight="500" style={fade(s>=1)}>arc = rθ</text>
      <path d="M 165,130 A 35,35 0 0,1 148,107" fill="none" stroke="#BA7517" strokeWidth="1.5" style={fade(s>=2)}/>
      <text x="168" y="120" fontSize="13" fill="#BA7517" fontWeight="600" style={fade(s>=2)}>θ</text>
      <text x="15" y="24" fontSize="12" fill="#633806" fontWeight="500" style={fade(s>=3)}>l = rθ</text>
      <text x="15" y="42" fontSize="12" fill="#633806" fontWeight="500" style={fade(s>=3)}>A = ½r²θ</text>
    </svg>
  );
}

// ── GAMIFICATION ──────────────────────────────────────────────────────────────

// XP and streak store (in-memory)
function useGameState() {
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [recentXp, setRecentXp] = useState(null);

  const awardXp = useCallback((amount, label) => {
    setXp(x => x + amount);
    setTotalCorrect(t => t + 1);
    setStreak(s => s + 1);
    setRecentXp({ amount, label });
    setTimeout(() => setRecentXp(null), 2000);
  }, []);

  const breakStreak = useCallback(() => setStreak(0), []);

  const level = Math.floor(xp / 100) + 1;
  const xpInLevel = xp % 100;

  return { xp, streak, totalCorrect, level, xpInLevel, recentXp, awardXp, breakStreak };
}

// Flash card mode
function FlashCard({ q, c, onCorrect, onIncorrect }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div>
      <div onClick={() => setFlipped(f => !f)} style={{
        background: flipped ? c.bg : "var(--color-background-primary)",
        border: `1.5px solid ${flipped ? c.border : "var(--color-border-tertiary)"}`,
        borderRadius:12, padding:"24px 20px", cursor:"pointer", minHeight:120,
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
        textAlign:"center", transition:"all 0.25s", userSelect:"none"
      }}>
        {!flipped ? (
          <>
            <div style={{ fontSize:11, color:"var(--color-text-tertiary)", marginBottom:10 }}>tap to reveal</div>
            <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", lineHeight:1.5 }}>{q.question}</div>
          </>
        ) : (
          <>
            <div style={{ fontSize:11, color:c.text, marginBottom:10 }}>answer</div>
            <div style={{ fontSize:15, fontWeight:500, color:c.text, fontFamily:"monospace", lineHeight:1.5 }}>{q.options[q.answer]}</div>
            <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginTop:8, lineHeight:1.5 }}>{q.explain}</div>
          </>
        )}
      </div>
      {flipped && (
        <div style={{ display:"flex", gap:8, marginTop:10 }}>
          <button onClick={onCorrect} style={{
            flex:1, padding:"9px", background:"#EAF3DE", border:"1.5px solid #3B6D11",
            borderRadius:8, fontSize:13, color:"#27500A", cursor:"pointer", fontWeight:500, fontFamily:"inherit"
          }}>Got it ✓</button>
          <button onClick={onIncorrect} style={{
            flex:1, padding:"9px", background:"#FCEBEB", border:"1.5px solid #A32D2D",
            borderRadius:8, fontSize:13, color:"#791F1F", cursor:"pointer", fontWeight:500, fontFamily:"inherit"
          }}>Not yet ✗</button>
        </div>
      )}
    </div>
  );
}

// Speed round
function SpeedRound({ questions, c, onDone, awardXp, breakStreak }) {
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTime(t => {
        if (t <= 1) { clearInterval(timerRef.current); setDone(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleAnswer = (i) => {
    if (chosen !== null || done) return;
    setChosen(i);
    const correct = i === questions[qIdx].answer;
    if (correct) { setScore(s => s + 1); awardXp(15, "+15 XP"); }
    else breakStreak();
    setTimeout(() => {
      setChosen(null);
      if (qIdx + 1 >= questions.length) setDone(true);
      else setQIdx(q => q + 1);
    }, 600);
  };

  const q = questions[qIdx % questions.length];
  const pct = (time / 30) * 100;
  const barColor = time > 15 ? "#3B6D11" : time > 8 ? "#BA7517" : "#D85A30";

  if (done) return (
    <div style={{ textAlign:"center", padding:"24px 16px" }}>
      <div style={{ fontSize:40, marginBottom:8 }}>⚡</div>
      <div style={{ fontSize:22, fontWeight:500, color:c.text, marginBottom:4 }}>Speed round done!</div>
      <div style={{ fontSize:15, color:"var(--color-text-secondary)", marginBottom:20 }}>{score} correct in 30 seconds</div>
      <button onClick={onDone} style={{ padding:"9px 20px", background:c.badge, color:"#fff", border:"none", borderRadius:8, fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>Back to practice</button>
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
        <span style={{ fontSize:12, color:"var(--color-text-secondary)" }}>⚡ Speed round</span>
        <span style={{ fontSize:13, fontWeight:500, color: time <= 8 ? "#D85A30" : "var(--color-text-primary)" }}>{time}s · {score} correct</span>
      </div>
      <div style={{ height:5, background:"var(--color-border-tertiary)", borderRadius:10, overflow:"hidden", marginBottom:14 }}>
        <div style={{ height:"100%", width:`${pct}%`, background:barColor, borderRadius:10, transition:"width 1s linear" }}/>
      </div>
      <div style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)", marginBottom:12, lineHeight:1.5 }}>{q.question}</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
        {q.options.map((opt, i) => {
          let bg = "var(--color-background-secondary)", border = "1px solid var(--color-border-tertiary)", col = "var(--color-text-primary)";
          if (chosen !== null) {
            if (i === q.answer) { bg="#EAF3DE"; border="1.5px solid #3B6D11"; col="#27500A"; }
            else if (i === chosen) { bg="#FCEBEB"; border="1.5px solid #A32D2D"; col="#791F1F"; }
          }
          return <button key={i} onClick={() => handleAnswer(i)} style={{ background:bg, border, borderRadius:8, padding:"9px 12px", textAlign:"left", fontSize:13, color:col, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>{opt}</button>;
        })}
      </div>
    </div>
  );
}

// XP pop
function XpPop({ recentXp }) {
  if (!recentXp) return null;
  return (
    <div style={{
      position:"fixed", top:16, right:16, background:"#EAF3DE", border:"1.5px solid #3B6D11",
      borderRadius:20, padding:"6px 14px", fontSize:13, fontWeight:500, color:"#27500A",
      zIndex:999, pointerEvents:"none", animation:"none"
    }}>
      {recentXp.label}
    </div>
  );
}

// ── UNITS DATA ────────────────────────────────────────────────────────────────
const units = [
  {
    id:"trig-right", color:"blue",
    outcomeCode:"MA11-3", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"uses the concepts and techniques of trigonometry in the solution of equations and problems involving geometric shapes",
    focusArea:"MA-T1 Trigonometry (T1.1)", title:"Right-Angled Triangles", emoji:"📐",
    learn: [
      { id:"tr-soh", icon:"?", title:"SOHCAHTOA — the three ratios",
        body:"In a right-angled triangle, the three trig ratios connect an angle θ to the sides relative to θ, not the right angle.",
        AnimDiagram: RightTriangleDiagram, diagramTitle:"Watch the triangle and ratios build",
        steps:[
          { label:"Draw the triangle", val:"Right angle, three sides, angle θ at bottom left" },
          { label:"Label the sides", val:"Opposite (a) faces θ. Adjacent (b) touches θ. Hypotenuse (c) is longest." },
          { label:"Mark the angle θ", val:"The angle we are working with" },
          { label:"The three ratios", val:"sin θ = opp/hyp   cos θ = adj/hyp   tan θ = opp/adj" },
        ]},
      { id:"tr-formula", icon:"f", title:"The three trig ratios",
        formula:"sin θ = opp/hyp     cos θ = adj/hyp     tan θ = opp/adj",
        tip:"To find a missing angle use the inverse: θ = sin⁻¹(opp/hyp)" },
      { id:"tr-worked", icon:"eg", title:"Worked example: find the missing side",
        body:"A right triangle has hypotenuse 12 cm and angle θ = 35°. Find the opposite side.",
        steps:[
          { label:"Identify what we know", val:"hyp = 12, θ = 35°, find opposite" },
          { label:"Choose ratio", val:"opposite involves sin: sin θ = opp/hyp" },
          { label:"Substitute", val:"sin 35° = opp / 12" },
          { label:"Solve", val:"opp = 12 × sin 35° ≈ 6.88 cm" },
        ]},
      { id:"tr-elev", icon:"i", title:"Angles of elevation and depression",
        body:"Elevation: angle measured upward from horizontal. Depression: angle measured downward. Both from the horizontal line.",
        tip:"Draw a horizontal line first. The angle of elevation from A to B equals the angle of depression from B to A." },
    ],
    practice: [
      { id:"tr-q1", question:"A ladder 5m long leans at 60° to the ground. How high up the wall?", options:["2.5 m","4.33 m","5.77 m","3.54 m"], answer:1, explain:"Height = 5 × sin 60° = 5 × (√3/2) ≈ 4.33 m" },
      { id:"tr-q2", question:"Which ratio connects the adjacent side to the hypotenuse?", options:["sin θ","cos θ","tan θ","cosec θ"], answer:1, explain:"CAH: cos θ = adjacent / hypotenuse." },
    ],
  },
  {
    id:"trig-nonright", color:"teal",
    outcomeCode:"MA11-3", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"uses the concepts and techniques of trigonometry in the solution of equations and problems involving geometric shapes",
    focusArea:"MA-T1 Trigonometry (T1.1)", title:"Sine Rule, Cosine Rule & Area", emoji:"📏",
    learn: [
      { id:"sr-intro", icon:"?", title:"When do I use each rule?",
        body:"For non-right-angled triangles. Sine rule when you have angle-side pairs. Cosine rule when you have two sides and the included angle, or all three sides.",
        AnimDiagram: SineRuleDiagram, diagramTitle:"A triangle with labelled sides and angles",
        steps:[
          { label:"Label the triangle", val:"Vertices A, B, C — sides a, b, c opposite each angle" },
          { label:"Angle-side pair?", val:"→ Use sine rule" },
        ]},
      { id:"sr-formula", icon:"f", title:"Sine rule and cosine rule",
        formula:"Sine: a/sin A = b/sin B = c/sin C",
        tip:"Cosine rule: c² = a² + b² − 2ab cos C.  Area = ½ab sin C. Check for ambiguous case when using sine rule to find an angle." },
      { id:"sr-worked", icon:"eg", title:"Worked example: find side using sine rule",
        body:"Triangle: A = 40°, B = 75°, b = 10 cm. Find side a.",
        steps:[
          { label:"Find angle C", val:"C = 180° − 40° − 75° = 65°" },
          { label:"Write sine rule", val:"a/sin A = b/sin B" },
          { label:"Substitute", val:"a/sin 40° = 10/sin 75°" },
          { label:"Solve", val:"a = 10 × sin 40° / sin 75° ≈ 6.65 cm" },
        ]},
      { id:"sr-cosine", icon:"eg", title:"Worked example: cosine rule",
        body:"Triangle: a = 7, b = 9, C = 50°. Find side c.",
        steps:[
          { label:"Write cosine rule", val:"c² = a² + b² − 2ab cos C" },
          { label:"Substitute", val:"c² = 49 + 81 − 2(7)(9) cos 50°" },
          { label:"Calculate", val:"c² = 130 − 81.0 = 49.0" },
          { label:"Answer", val:"c = √49.0 ≈ 7.0 cm" },
        ]},
    ],
    practice: [
      { id:"sr-q1", question:"Area of a triangle with a=6, b=9, C=45° is:", options:["19.1 cm²","27 cm²","54 cm²","13.5 cm²"], answer:0, explain:"Area = ½ × 6 × 9 × sin 45° = 27 × 0.7071 ≈ 19.1 cm²" },
      { id:"sr-q2", question:"Cosine rule is most directly used when you have:", options:["Two angles and a side","Two sides and the included angle","Three angles","One side and one angle"], answer:1, explain:"Cosine rule: c² = a² + b² − 2ab cos C requires two sides and the angle between them." },
    ],
  },
  {
    id:"radians", color:"purple",
    outcomeCode:"MA11-4", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"uses the concepts and techniques of periodic functions in the solutions of trigonometric equations or proof of trigonometric identities",
    focusArea:"MA-T1 Radians (T1.2)", title:"Radians, Arc Length & Sectors", emoji:"🔄",
    learn: [
      { id:"rad-what", icon:"?", title:"What is a radian?",
        body:"One radian is the angle when the arc length equals the radius. There are 2π radians in a full revolution.",
        AnimDiagram: RadianDiagram, diagramTitle:"Watch the radian definition build",
        steps:[
          { label:"Draw the circle", val:"Radius r from centre" },
          { label:"Mark arc = r", val:"Arc length along the circle equals r" },
          { label:"That angle", val:"Is exactly 1 radian" },
          { label:"Conversion", val:"360° = 2π rad   so   1° = π/180 rad" },
        ]},
      { id:"rad-convert", icon:"f", title:"Converting degrees ↔ radians",
        formula:"Degrees → Radians: × π/180.   Radians → Degrees: × 180/π",
        tip:"Key exact values: 30°=π/6, 45°=π/4, 60°=π/3, 90°=π/2, 180°=π, 360°=2π" },
      { id:"rad-sector", icon:"eg", title:"Worked example: arc length and sector area",
        body:"Sector with radius 8 cm and angle θ = 1.2 radians.",
        AnimDiagram: SectorDiagram, diagramTitle:"Sector with arc and area formulas",
        steps:[
          { label:"Values", val:"r = 8 cm, θ = 1.2 rad" },
          { label:"Arc length", val:"l = rθ = 8 × 1.2 = 9.6 cm" },
          { label:"Sector area", val:"A = ½r²θ = ½ × 64 × 1.2 = 38.4 cm²" },
          { label:"Note", val:"θ MUST be in radians for both formulas" },
        ]},
      { id:"rad-exact", icon:"i", title:"Exact values table",
        cards:[
          { label:"30° (π/6)", desc:"sin=½, cos=√3/2, tan=1/√3" },
          { label:"45° (π/4)", desc:"sin=1/√2, cos=1/√2, tan=1" },
          { label:"60° (π/3)", desc:"sin=√3/2, cos=½, tan=√3" },
          { label:"90° (π/2)", desc:"sin=1, cos=0, tan=undef" },
        ]},
    ],
    practice: [
      { id:"rad-q1", question:"Convert 150° to radians (exact).", options:["5π/6","2π/3","3π/4","7π/6"], answer:0, explain:"150 × π/180 = 5π/6" },
      { id:"rad-q2", question:"Sector with r=5, θ=0.8 rad. Arc length?", options:["4 cm","4.5 cm","5 cm","6.25 cm"], answer:0, explain:"l = rθ = 5 × 0.8 = 4 cm" },
    ],
  },
  {
    id:"unit-circle", color:"amber",
    outcomeCode:"MA11-4", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"uses the concepts and techniques of periodic functions in the solutions of trigonometric equations or proof of trigonometric identities",
    focusArea:"MA-T1/T2 Unit Circle & Graphs", title:"Unit Circle & Trig Graphs", emoji:"⭕",
    learn: [
      { id:"uc-what", icon:"?", title:"The unit circle definition",
        body:"For any angle θ from the positive x-axis, the point on the unit circle has coordinates (cos θ, sin θ).",
        AnimDiagram: UnitCircleDiagram, diagramTitle:"Unit circle — sin and cos as coordinates",
        steps:[
          { label:"Draw the unit circle", val:"Radius = 1, centre at origin" },
          { label:"Pick angle θ", val:"Rotate anticlockwise from positive x-axis" },
          { label:"Read coordinates", val:"x = cos θ,   y = sin θ" },
          { label:"ASTC rule", val:"Q1: all+.  Q2: sin+.  Q3: tan+.  Q4: cos+" },
        ]},
      { id:"uc-graphs", icon:"i", title:"Key features of trig graphs",
        cards:[
          { label:"y = sin x", desc:"Period 2π. Range [−1,1]. Starts (0,0)." },
          { label:"y = cos x", desc:"Period 2π. Range [−1,1]. Starts (0,1)." },
          { label:"y = tan x", desc:"Period π. Asymptotes at x=π/2+nπ." },
          { label:"Periodicity", desc:"sin/cos: 360° (2π). tan: 180° (π)." },
        ]},
      { id:"uc-reciprocal", icon:"f", title:"Reciprocal trig functions (MA-T2)",
        formula:"cosec x = 1/sin x     sec x = 1/cos x     cot x = cos x/sin x",
        tip:"Cosec undefined when sin x = 0. Sec undefined when cos x = 0." },
    ],
    practice: [
      { id:"uc-q1", question:"In which quadrant is sin θ negative and cos θ positive?", options:["Q1","Q2","Q3","Q4"], answer:3, explain:"Q4: x > 0 (cos+), y < 0 (sin−). ASTC: Q4 is 'cos positive'." },
      { id:"uc-q2", question:"Exact value of cos(π/3)?", options:["√3/2","1/2","1/√2","√3"], answer:1, explain:"π/3 = 60°. cos 60° = 1/2." },
    ],
  },
  {
    id:"identities", color:"coral",
    outcomeCode:"MA11-4", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"uses the concepts and techniques of periodic functions in the solutions of trigonometric equations or proof of trigonometric identities",
    focusArea:"MA-T2 Trigonometric Identities", title:"Pythagorean Identities & Proofs", emoji:"🔧",
    learn: [
      { id:"id-pyth", icon:"f", title:"The three Pythagorean identities",
        formula:"cos²x + sin²x = 1     1 + tan²x = sec²x     1 + cot²x = cosec²x",
        tip:"Divide cos²x + sin²x = 1 by cos²x to get the second. Divide by sin²x for the third." },
      { id:"id-also", icon:"f", title:"Key ratio identity",
        formula:"tan x = sin x / cos x   (cos x ≠ 0)",
        tip:"This plus the Pythagorean identities are the main tools for all proofs." },
      { id:"id-strategy", icon:"i", title:"Strategy for proving identities",
        steps:[
          { label:"Start one side only", val:"Pick the more complex side — usually LHS" },
          { label:"Use identities", val:"sub sin²x+cos²x=1, tan x=sinx/cosx, reciprocals" },
          { label:"Simplify step by step", val:"Factorise, expand, or find common denominators" },
          { label:"Show equality", val:"Write LHS = ... = RHS. Never work both sides at once." },
        ]},
      { id:"id-worked", icon:"eg", title:"Worked example: prove the identity",
        body:"Prove: (1 − cos²x) / sin x = sin x",
        steps:[
          { label:"Start LHS", val:"(1 − cos²x) / sin x" },
          { label:"Replace 1 − cos²x", val:"sin²x + cos²x = 1  →  1 − cos²x = sin²x" },
          { label:"Substitute", val:"sin²x / sin x" },
          { label:"Simplify", val:"= sin x  = RHS  ✓" },
        ]},
    ],
    practice: [
      { id:"id-q1", question:"Dividing cos²x + sin²x = 1 by cos²x gives:", options:["1 + cot²x = cosec²x","1 + tan²x = sec²x","tan²x − 1 = sec²x","sin²x + 1 = cos²x"], answer:1, explain:"Each term ÷ cos²x: 1 + sin²x/cos²x = 1/cos²x → 1 + tan²x = sec²x" },
      { id:"id-q2", question:"Simplify: sin x × cot x", options:["1","cos x","tan x","sin²x"], answer:1, explain:"cot x = cos x/sin x, so sin x × cos x/sin x = cos x" },
    ],
  },
  {
    id:"deriv-intro", color:"pink",
    outcomeCode:"MA11-5", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"interprets the meaning of the derivative, determines the derivative of functions and applies these to solve simple practical problems",
    focusArea:"C1.1–C1.3 Introduction to Differentiation", title:"The Derivative — First Principles", emoji:"📈",
    learn: [
      { id:"di-gradient", icon:"?", title:"From secants to tangents",
        body:"The gradient of a secant through two nearby points approximates the tangent gradient. As the points get closer, the approximation becomes exact — that's the derivative.",
        AnimDiagram: DerivativeDiagram, diagramTitle:"Secant approaches tangent as points converge",
        steps:[
          { label:"Draw a curve", val:"Any continuous curve y = f(x)" },
          { label:"Draw a secant", val:"Straight line through two points on the curve" },
          { label:"Move points closer", val:"The secant rotates toward the tangent" },
          { label:"Tangent gradient", val:"This limit is the derivative f'(x)" },
        ]},
      { id:"di-dq", icon:"f", title:"The difference quotient",
        formula:"[f(x+h) − f(x)] / h  =  gradient of the secant",
        tip:"Also the average rate of change of f(x) over the interval [x, x+h]." },
      { id:"di-firstp", icon:"f", title:"First principles definition",
        formula:"f'(x) = lim(h→0) [f(x+h) − f(x)] / h",
        tip:"Also written dy/dx or y'. The limit gives the exact gradient of the tangent." },
      { id:"di-worked", icon:"eg", title:"Worked example: first principles for f(x) = x²",
        steps:[
          { label:"Write f(x+h)", val:"(x+h)² = x² + 2xh + h²" },
          { label:"Difference quotient", val:"[x²+2xh+h²−x²]/h = [2xh+h²]/h" },
          { label:"Simplify", val:"= 2x + h" },
          { label:"Take limit h→0", val:"f'(x) = 2x" },
        ]},
    ],
    practice: [
      { id:"di-q1", question:"First principles derivative of f(x) = x³ is:", options:["3x","3x²","x²","2x³"], answer:1, explain:"f'(x) = 3x². Matches power rule: bring power down, reduce by 1." },
      { id:"di-q2", question:"The difference quotient [f(x+h)−f(x)]/h represents:", options:["Tangent gradient","Gradient of the secant","y-intercept","Area under the curve"], answer:1, explain:"It's the gradient of the secant (chord). As h→0 it becomes the tangent gradient." },
    ],
  },
  {
    id:"deriv-calc", color:"green",
    outcomeCode:"MA11-5", outcomeType:"Stage 6 Year 11",
    outcomeDesc:"interprets the meaning of the derivative, determines the derivative of functions and applies these to solve simple practical problems",
    focusArea:"C1.4 Calculating with Derivatives", title:"Differentiation Rules", emoji:"✏️",
    learn: [
      { id:"dc-power", icon:"f", title:"The power rule",
        formula:"d/dx(xⁿ) = nxⁿ⁻¹   for all real n",
        tip:"Bring the power down and multiply, then reduce the power by 1. Constants → 0." },
      { id:"dc-power-eg", icon:"eg", title:"Worked example: power rule",
        AnimDiagram: DifferentiateDiagram, diagramTitle:"Power rule applied to each function",
        steps:[
          { label:"Rule", val:"d/dx(xⁿ) = nxⁿ⁻¹" },
          { label:"x³", val:"→ 3x²" },
          { label:"x⁵", val:"→ 5x⁴" },
          { label:"5x²", val:"→ 10x" },
          { label:"Constant 7", val:"→ 0" },
        ]},
      { id:"dc-rules", icon:"i", title:"Sum, difference and constant multiple",
        steps:[
          { label:"Constant multiple", val:"d/dx[k·f(x)] = k·f'(x)" },
          { label:"Sum rule", val:"d/dx[f+g] = f'(x)+g'(x)" },
          { label:"Difference rule", val:"d/dx[f−g] = f'(x)−g'(x)" },
        ]},
      { id:"dc-product", icon:"f", title:"Product, quotient and chain rules",
        formula:"Product: (uv)' = uv'+u'v     Quotient: (u/v)' = (vu'−uv')/v²     Chain: dy/dx = (dy/du)×(du/dx)",
        tip:"Chain rule: differentiate the outside, leave inside unchanged, multiply by inside derivative." },
      { id:"dc-chain-eg", icon:"eg", title:"Worked example: chain rule for y = (3x+2)⁵",
        steps:[
          { label:"Identify outer/inner", val:"Outer: u⁵   Inner: u = 3x+2" },
          { label:"Differentiate outer", val:"5u⁴ = 5(3x+2)⁴" },
          { label:"Differentiate inner", val:"du/dx = 3" },
          { label:"Multiply", val:"dy/dx = 15(3x+2)⁴" },
        ]},
    ],
    practice: [
      { id:"dc-q1", question:"Differentiate f(x) = 4x³ − 2x² + 7x − 3", options:["12x²−4x+7","4x²−4x+7","12x²−4x","3x²−2x"], answer:0, explain:"3×4x² − 2×2x + 7 − 0 = 12x² − 4x + 7" },
      { id:"dc-q2", question:"d/dx[(2x+1)⁴] using chain rule =", options:["4(2x+1)³","8(2x+1)³","8(2x+1)⁴","4(2x+1)"], answer:1, explain:"Outer: 4(2x+1)³, inner derivative: 2. Total: 8(2x+1)³" },
    ],
  },
];

// ── SHARED UI ─────────────────────────────────────────────────────────────────
function DiagramBox({ title, children }) {
  return (
    <div style={{ background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:10, padding:"12px 10px 8px", margin:"10px 0" }}>
      {title && <div style={{ fontSize:11, color:"var(--color-text-secondary)", marginBottom:6, textAlign:"center" }}>{title}</div>}
      {children}
    </div>
  );
}

function IconCircle({ icon, color }) {
  const c = PALETTE[color];
  return <div style={{ width:30, height:30, borderRadius:"50%", background:c.light, border:`1.5px solid ${c.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:500, fontSize:11, color:c.text, flexShrink:0 }}>{icon}</div>;
}

function FormulaBox({ formula, color, tts }) {
  const c = PALETTE[color];
  return (
    <div style={{ background:c.bg, border:`1.5px solid ${c.border}`, borderRadius:10, padding:"11px 16px", margin:"10px 0", fontFamily:"monospace", fontSize:13, color:c.text, textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
      <span>{formula}</span><SpeakBtn text={formula} tts={tts} c={c}/>
    </div>
  );
}

function TipBox({ tip, tts, c }) {
  return (
    <div style={{ background:"#FAEEDA", border:"1px solid #BA7517", borderRadius:8, padding:"9px 13px", marginTop:10, fontSize:13, color:"#633806", display:"flex", gap:8, alignItems:"flex-start" }}>
      <span style={{ flexShrink:0 }}>💡</span><span style={{ flex:1 }}>{tip}</span><SpeakBtn text={tip} tts={tts} c={c}/>
    </div>
  );
}

function MiniCards({ cards, color, tts }) {
  const c = PALETTE[color];
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))", gap:8, marginTop:10 }}>
      {cards.map((card,i) => (
        <div key={i} style={{ background:c.bg, border:`1px solid ${c.light}`, borderRadius:8, padding:"10px" }}>
          <div style={{ fontWeight:500, fontSize:13, color:c.text, marginBottom:3, display:"flex", alignItems:"center", gap:4 }}>
            <span>{card.label}</span><SpeakBtn text={`${card.label}. ${card.desc}`} tts={tts} c={c}/>
          </div>
          <div style={{ fontSize:12, color:"var(--color-text-secondary)", lineHeight:1.5 }}>{card.desc}</div>
        </div>
      ))}
    </div>
  );
}

function StepList({ steps, color, reveal, tts }) {
  const c = PALETTE[color];
  const showAll = reveal === undefined;
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6, marginTop:8 }}>
      {steps.map((s,i) => {
        const visible = showAll || i < reveal;
        return (
          <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", opacity:visible?1:0.2, transition:"opacity 0.3s" }}>
            <div style={{ width:22, height:22, borderRadius:"50%", flexShrink:0, marginTop:1, background:visible?c.badge:"#D3D1C7", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:500 }}>
              {visible?"✓":i+1}
            </div>
            <div style={{ fontSize:14, lineHeight:1.6, flex:1 }}>
              <span style={{ color:"var(--color-text-secondary)", marginRight:6 }}>{s.label}:</span>
              <span style={{ fontFamily:"monospace", color:"var(--color-text-primary)", fontWeight:visible?500:400 }}>{s.val}</span>
            </div>
            {visible && <SpeakBtn text={`${s.label}. ${s.val}`} tts={tts} c={c}/>}
          </div>
        );
      })}
    </div>
  );
}

function LearnChunk({ chunk, color, expanded, onToggle, tts }) {
  const c = PALETTE[color];
  const isWorked = chunk.icon === "eg";
  const hasAnim = !!chunk.AnimDiagram;
  const [reveal, setReveal] = useState(0);

  const handleNext = () => {
    const next = reveal + 1;
    setReveal(next);
    if (tts.enabled && chunk.steps?.[next-1]) tts.speak(`${chunk.steps[next-1].label}. ${chunk.steps[next-1].val}`);
  };

  return (
    <div style={{ border:`1.5px solid ${expanded?c.border:"var(--color-border-tertiary)"}`, borderRadius:10, background:"var(--color-background-primary)", marginBottom:7, overflow:"hidden", transition:"border-color 0.2s" }}>
      <button onClick={onToggle} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"11px 14px", background:"none", border:"none", cursor:"pointer", textAlign:"left", fontFamily:"inherit" }}>
        <IconCircle icon={chunk.icon} color={color}/>
        <span style={{ fontSize:14, fontWeight:500, color:"var(--color-text-primary)", flex:1, lineHeight:1.4 }}>{chunk.title}</span>
        {tts.enabled && <SpeakBtn text={`${chunk.title}. ${[chunk.body,chunk.formula,chunk.tip].filter(Boolean).join(". ")}`} tts={tts} c={c}/>}
        <span style={{ color:expanded?c.badge:"var(--color-text-tertiary)", fontSize:18, display:"inline-block", transform:expanded?"rotate(90deg)":"none", transition:"transform 0.2s" }}>›</span>
      </button>
      {expanded && (
        <div style={{ padding:"0 14px 14px", borderTop:"0.5px solid var(--color-border-tertiary)" }}>
          <div style={{ height:10 }}/>
          {chunk.body && <div style={{ display:"flex", gap:6, marginBottom:6 }}><p style={{ fontSize:14, lineHeight:1.75, color:"var(--color-text-primary)", margin:0, flex:1 }}>{chunk.body}</p><SpeakBtn text={chunk.body} tts={tts} c={c}/></div>}
          {chunk.formula && <FormulaBox formula={chunk.formula} color={color} tts={tts}/>}
          {chunk.tip && <TipBox tip={chunk.tip} tts={tts} c={c}/>}
          {chunk.cards && <MiniCards cards={chunk.cards} color={color} tts={tts}/>}
          {chunk.steps && !isWorked && !hasAnim && <StepList steps={chunk.steps} color={color} tts={tts}/>}
          {(isWorked || (hasAnim && chunk.steps)) && (
            <div>
              {hasAnim && (
                <DiagramBox title={chunk.diagramTitle}>
                  <chunk.AnimDiagram step={reveal-1}/>
                </DiagramBox>
              )}
              <StepList steps={chunk.steps} color={color} reveal={reveal} tts={tts}/>
              <div style={{ display:"flex", gap:8, marginTop:12, alignItems:"center" }}>
                {reveal < chunk.steps.length
                  ? <button onClick={handleNext} style={{ background:c.badge, color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontSize:13, cursor:"pointer", fontFamily:"inherit", fontWeight:500 }}>{reveal===0?"Start →":"Show next step →"}</button>
                  : <span style={{ fontSize:13, color:"#27500A", fontWeight:500 }}>All steps shown ✓</span>
                }
                {reveal > 0 && <button onClick={()=>setReveal(0)} style={{ background:"none", border:"1px solid var(--color-border-secondary)", borderRadius:8, padding:"7px 12px", fontSize:13, cursor:"pointer", fontFamily:"inherit", color:"var(--color-text-secondary)" }}>Reset</button>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── PRACTICE PANEL (MCQ + Flashcard + Speed Round) ─────────────────────────
function PracticePanel({ unit, tts, game }) {
  const c = PALETTE[unit.color];
  const [mode, setMode] = useState("mcq");
  const [speedActive, setSpeedActive] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [choices, setChoices] = useState({});
  const allQ = unit.practice;

  const handleMCQ = (qid, i, q) => {
    if (choices[qid] !== undefined) return;
    setChoices(prev => ({ ...prev, [qid]: i }));
    if (i === q.answer) { game.awardXp(10, "+10 XP"); if (tts.enabled) tts.speak("Correct! " + q.explain); }
    else { game.breakStreak(); if (tts.enabled) tts.speak("Not quite. " + q.explain); }
  };

  return (
    <div>
      {/* Mode switcher */}
      <div style={{ display:"flex", gap:6, marginBottom:14 }}>
        {[
          { id:"mcq", label:"Multiple choice", icon:"✏️" },
          { id:"flash", label:"Flash cards", icon:"🃏" },
          { id:"speed", label:"Speed round ⚡", icon:"⚡" },
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); setSpeedActive(false); }} style={{
            flex:1, padding:"8px 4px", borderRadius:8, border:"1.5px solid",
            borderColor: mode===m.id ? c.border : "var(--color-border-tertiary)",
            background: mode===m.id ? c.bg : "var(--color-background-secondary)",
            color: mode===m.id ? c.text : "var(--color-text-secondary)",
            fontSize:12, fontWeight:mode===m.id?500:400, cursor:"pointer", fontFamily:"inherit"
          }}>{m.label}</button>
        ))}
      </div>

      {/* Instruction banner */}
      <div style={{ background:c.bg, border:`1px solid ${c.light}`, borderRadius:9, padding:"9px 13px", marginBottom:12, fontSize:12, color:c.text, lineHeight:1.6 }}>
        {mode==="mcq" && "Choose the correct answer. Each correct answer earns 10 XP."}
        {mode==="flash" && "Read the question, then tap to reveal the answer. Mark yourself honestly."}
        {mode==="speed" && "Answer as many as you can in 30 seconds. Each correct answer earns 15 XP!"}
      </div>

      {/* MCQ */}
      {mode==="mcq" && allQ.map((q,i) => {
        const chosen = choices[q.id];
        const answered = chosen !== undefined;
        const correct = chosen === q.answer;
        return (
          <div key={q.id} style={{ border:"1.5px solid var(--color-border-tertiary)", borderRadius:10, background:"var(--color-background-primary)", padding:"13px 15px", marginBottom:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:11 }}>
              <div style={{ width:24, height:24, borderRadius:"50%", background:c.badge, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:500, flexShrink:0 }}>{i+1}</div>
              <p style={{ margin:0, fontSize:14, fontWeight:500, color:"var(--color-text-primary)", lineHeight:1.5, flex:1 }}>{q.question}</p>
              <SpeakBtn text={q.question} tts={tts} c={c}/>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
              {q.options.map((opt,j) => {
                let bg="var(--color-background-secondary)", border="1px solid var(--color-border-tertiary)", col="var(--color-text-primary)";
                if (answered) {
                  if (j===q.answer) { bg="#EAF3DE"; border="1.5px solid #3B6D11"; col="#27500A"; }
                  else if (j===chosen) { bg="#FCEBEB"; border="1.5px solid #A32D2D"; col="#791F1F"; }
                  else col="var(--color-text-tertiary)";
                }
                return <button key={j} disabled={answered} onClick={()=>handleMCQ(q.id,j,q)} style={{ background:bg, border, borderRadius:8, padding:"9px 12px", textAlign:"left", fontSize:13, color:col, cursor:answered?"default":"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>{opt}</button>;
              })}
            </div>
            {answered && (
              <div style={{ marginTop:9, padding:"8px 12px", borderRadius:8, background:correct?"#EAF3DE":"#FCEBEB", border:`1px solid ${correct?"#3B6D11":"#A32D2D"}`, color:correct?"#27500A":"#791F1F", fontSize:13, lineHeight:1.6, display:"flex", gap:6 }}>
                <span style={{ flex:1 }}><strong>{correct?"Correct!":"Not quite."}</strong> {q.explain}</span>
                <SpeakBtn text={(correct?"Correct! ":"Not quite. ")+q.explain} tts={tts} c={c}/>
              </div>
            )}
            {answered && <button onClick={()=>setChoices(p=>({...p,[q.id]:undefined}))} style={{ marginTop:6, fontSize:12, color:"var(--color-text-secondary)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline", padding:0 }}>Try again</button>}
          </div>
        );
      })}

      {/* Flash cards */}
      {mode==="flash" && (
        <div>
          <div style={{ fontSize:12, color:"var(--color-text-secondary)", marginBottom:10 }}>Card {flashIdx+1} of {allQ.length}</div>
          <FlashCard
            q={allQ[flashIdx]} c={c}
            onCorrect={() => { game.awardXp(10,"+10 XP"); setFlashIdx(x=>(x+1)%allQ.length); }}
            onIncorrect={() => { game.breakStreak(); setFlashIdx(x=>(x+1)%allQ.length); }}
          />
          <div style={{ display:"flex", justifyContent:"center", gap:6, marginTop:12 }}>
            {allQ.map((_,i) => <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:i===flashIdx?c.badge:"var(--color-border-tertiary)" }}/>)}
          </div>
        </div>
      )}

      {/* Speed round */}
      {mode==="speed" && !speedActive && (
        <div style={{ textAlign:"center", padding:"20px 0" }}>
          <div style={{ fontSize:32, marginBottom:10 }}>⚡</div>
          <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)", marginBottom:6 }}>Speed round</div>
          <div style={{ fontSize:13, color:"var(--color-text-secondary)", marginBottom:18 }}>Answer as many questions as you can in 30 seconds</div>
          <button onClick={()=>setSpeedActive(true)} style={{ padding:"9px 24px", background:c.badge, color:"#fff", border:"none", borderRadius:8, fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>Start ⚡</button>
        </div>
      )}
      {mode==="speed" && speedActive && (
        <SpeedRound questions={allQ} c={c} onDone={()=>setSpeedActive(false)} awardXp={game.awardXp} breakStreak={game.breakStreak}/>
      )}
    </div>
  );
}

// ── UNIT PANEL ────────────────────────────────────────────────────────────────
function UnitPanel({ unit, done, onDone, tts, game }) {
  const c = PALETTE[unit.color];
  const [openLearn, setOpenLearn] = useState(null);
  const [section, setSection] = useState("learn");

  return (
    <div style={{ border:`2px solid ${c.border}`, borderRadius:14, background:"var(--color-background-primary)", overflow:"hidden" }}>
      {/* Header */}
      <div style={{ background:c.bg, padding:"14px 18px", borderBottom:`1.5px solid ${c.light}` }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:8, marginBottom:8 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:22 }}>{unit.emoji}</span>
            <div>
              <h2 style={{ margin:0, fontSize:16, fontWeight:500, color:c.text }}>{unit.title}</h2>
              <div style={{ fontSize:11, color:c.text, opacity:0.75, marginTop:2 }}>{unit.focusArea}</div>
            </div>
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap" }}>
            <span style={{ background:c.badge, color:"#fff", fontSize:11, fontWeight:500, padding:"3px 9px", borderRadius:20 }}>{unit.outcomeCode}</span>
            {done && <span style={{ fontSize:12, color:"#27500A", background:"#EAF3DE", border:"1px solid #3B6D11", borderRadius:20, padding:"2px 9px" }}>done</span>}
          </div>
        </div>
        <div style={{ background:"rgba(255,255,255,0.5)", borderRadius:8, padding:"7px 11px", fontSize:12, color:c.text, lineHeight:1.6, borderLeft:`3px solid ${c.border}`, display:"flex", gap:6 }}>
          <span style={{ flex:1 }}>A student {unit.outcomeDesc}.</span>
          <SpeakBtn text={`A student ${unit.outcomeDesc}.`} tts={tts} c={c}/>
        </div>
      </div>

      {/* Section tabs */}
      <div style={{ display:"flex", borderBottom:"1.5px solid var(--color-border-tertiary)", background:"var(--color-background-secondary)" }}>
        {[{id:"learn",label:"Learn",desc:"Explanations & examples"},{id:"practice",label:"Practice",desc:"MCQ · flash cards · speed round"}].map(s => (
          <button key={s.id} onClick={()=>setSection(s.id)} style={{ flex:1, padding:"10px 14px", border:"none", borderBottom:section===s.id?`3px solid ${c.badge}`:"3px solid transparent", background:section===s.id?"var(--color-background-primary)":"none", cursor:"pointer", fontFamily:"inherit", textAlign:"left" }}>
            <div style={{ fontSize:14, fontWeight:500, color:section===s.id?c.text:"var(--color-text-secondary)" }}>{s.label}</div>
            <div style={{ fontSize:11, color:"var(--color-text-tertiary)", marginTop:1 }}>{s.desc}</div>
          </button>
        ))}
      </div>

      <div style={{ padding:"13px 15px" }}>
        {section==="learn" && (
          <div>
            <p style={{ fontSize:12, color:"var(--color-text-secondary)", margin:"0 0 10px" }}>Tap a section to open it. Work through one at a time.</p>
            {unit.learn.map(chunk => (
              <LearnChunk key={chunk.id} chunk={chunk} color={unit.color} expanded={openLearn===chunk.id} onToggle={()=>setOpenLearn(o=>o===chunk.id?null:chunk.id)} tts={tts}/>
            ))}
            <button onClick={()=>setSection("practice")} style={{ marginTop:6, width:"100%", padding:"10px", background:c.badge, color:"#fff", border:"none", borderRadius:9, fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>
              Ready to practice →
            </button>
          </div>
        )}
        {section==="practice" && (
          <div>
            <PracticePanel unit={unit} tts={tts} game={game}/>
            {!done && <button onClick={onDone} style={{ marginTop:10, width:"100%", padding:"10px", background:c.badge, color:"#fff", border:"none", borderRadius:9, fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>Mark unit as complete</button>}
            {done && <div style={{ textAlign:"center", fontSize:13, color:"#27500A", paddingTop:6 }}>Unit complete ✓</div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ── APP ────────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState([]);
  const tts = useTTS();
  const game = useGameState();
  const unit = units[tab];
  const progress = Math.round((done.length/units.length)*100);

  return (
    <div style={{ fontFamily:"var(--font-sans)", maxWidth:700, margin:"0 auto", paddingBottom:40 }}>
      <XpPop recentXp={game.recentXp}/>

      {/* Header */}
      <div style={{ background:"var(--color-background-primary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"12px 16px 0", position:"sticky", top:0, zIndex:10 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10, flexWrap:"wrap", gap:8 }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color:"var(--color-text-primary)" }}>Year 11 Mathematics Advanced</div>
            <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>Task 2 · 10 June 2025 · MA11-1,3,4,5,8,9</div>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {/* XP bar */}
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ fontSize:11, color:"var(--color-text-secondary)", whiteSpace:"nowrap" }}>Lv {game.level}</span>
              <div style={{ width:60, height:6, background:"var(--color-border-tertiary)", borderRadius:10, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${game.xpInLevel}%`, background:"#534AB7", borderRadius:10, transition:"width 0.4s" }}/>
              </div>
              <span style={{ fontSize:11, color:"#534AB7", fontWeight:500 }}>{game.xp} XP</span>
            </div>
            {/* Streak */}
            {game.streak > 0 && (
              <div style={{ background:"#FAEEDA", border:"1px solid #BA7517", borderRadius:20, padding:"3px 9px", fontSize:11, color:"#633806", fontWeight:500 }}>
                🔥 {game.streak}
              </div>
            )}
            {/* TTS */}
            {tts.supported && (
              <button onClick={tts.toggle} style={{ display:"flex", alignItems:"center", gap:5, padding:"5px 10px", borderRadius:20, border:"1.5px solid", borderColor:tts.enabled?"#534AB7":"var(--color-border-secondary)", background:tts.enabled?"#EEEDFE":"var(--color-background-secondary)", color:tts.enabled?"#3C3489":"var(--color-text-secondary)", fontSize:11, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>
                <span>{tts.speaking?"🔊":tts.enabled?"🔉":"🔇"}</span>
                <span>{tts.enabled?"audio on":"audio off"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Overall progress */}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
          <div style={{ flex:1, height:4, background:"var(--color-border-tertiary)", borderRadius:10, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${progress}%`, background:"#3B6D11", borderRadius:10, transition:"width 0.5s" }}/>
          </div>
          <span style={{ fontSize:11, color:"var(--color-text-secondary)", whiteSpace:"nowrap" }}>{done.length}/{units.length} units</span>
        </div>

        {/* Unit tabs */}
        <div style={{ display:"flex", gap:3, overflowX:"auto", paddingBottom:1 }}>
          {units.map((u,i) => {
            const c = PALETTE[u.color]; const active = tab===i;
            return (
              <button key={u.id} onClick={()=>setTab(i)} style={{ flexShrink:0, padding:"6px 10px", borderRadius:"7px 7px 0 0", border:active?`1.5px solid ${c.border}`:"1.5px solid transparent", borderBottom:active?`2px solid ${c.badge}`:"1.5px solid transparent", background:active?c.bg:"none", color:active?c.text:"var(--color-text-secondary)", fontSize:12, fontWeight:active?500:400, cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", gap:4 }}>
                <span>{u.emoji}</span>
                <span>{u.title.split(" ").slice(0,2).join(" ")}</span>
                {done.includes(u.id) && <span style={{ color:"#3B6D11", fontSize:10 }}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding:"13px 13px 0" }}>
        {/* Exam reminder */}
        <div style={{ background:"#FAEEDA", border:"1px solid #BA7517", borderRadius:10, padding:"9px 13px", marginBottom:13, fontSize:12, color:"#633806", lineHeight:1.6 }}>
          <strong>📋 Exam:</strong> 10 June 2025 · 55 min · 30% · Pen, pencil, ruler, eraser, NESA calculator · Desmos required · Reference sheet provided · No white-out
        </div>

        <UnitPanel unit={unit} done={done.includes(unit.id)} onDone={()=>setDone(d=>[...d,unit.id])} tts={tts} game={game}/>

        <div style={{ display:"flex", justifyContent:"space-between", marginTop:13 }}>
          <button disabled={tab===0} onClick={()=>setTab(t=>t-1)} style={{ padding:"8px 14px", borderRadius:8, border:"1px solid var(--color-border-secondary)", background:"none", color:"var(--color-text-secondary)", fontSize:13, cursor:tab===0?"not-allowed":"pointer", opacity:tab===0?0.4:1, fontFamily:"inherit" }}>← Previous</button>
          <button disabled={tab===units.length-1} onClick={()=>setTab(t=>t+1)} style={{ padding:"8px 14px", borderRadius:8, background:tab===units.length-1?"var(--color-background-secondary)":PALETTE[unit.color].badge, color:tab===units.length-1?"var(--color-text-secondary)":"#fff", border:"none", fontSize:13, cursor:tab===units.length-1?"not-allowed":"pointer", opacity:tab===units.length-1?0.4:1, fontFamily:"inherit", fontWeight:500 }}>Next →</button>
        </div>
        <p style={{ fontSize:11, color:"var(--color-text-tertiary)", textAlign:"center", marginTop:13 }}>
          NSW Mathematics Advanced Stage 6 Syllabus · Kincoppal–Rose Bay Task 2
        </p>
      </div>
    </div>
  );
}
