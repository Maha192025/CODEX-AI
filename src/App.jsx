import { useState, useRef, useCallback, useEffect } from "react";

const LANGUAGES = ["Python","JavaScript","TypeScript","Java","C","C++","Go","Rust","HTML","CSS","SQL"];

const MODES = [
  { id: "beginner",     label: "Beginner",     icon: "🌱" },
  { id: "intermediate", label: "Intermediate", icon: "⚡" },
  { id: "expert",       label: "Expert",       icon: "🔬" },
  { id: "interview",    label: "Interview",    icon: "🎯" },
  { id: "summary",      label: "Summary",      icon: "✦"  },
];

const TASKS = [
  { id: "explain",    label: "Explain"    },
  { id: "debug",      label: "Debug"      },
  { id: "optimize",   label: "Optimize"   },
  { id: "pseudocode", label: "Pseudocode" },
];

const SNIPPETS = {
  Python:`def fibonacci(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
  JavaScript:`async function fetchUser(id) {
  try {
    const res = await fetch(\`/api/users/\${id}\`);
    if (!res.ok) throw new Error('Not found');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}`,
  TypeScript:`interface User {
  id: number;
  name: string;
  email: string;
}

function greetUser(user: User): string {
  return \`Hello, \${user.name}!\`;
}`,
  Java:`public class BinarySearch {
  public static int search(int[] arr, int t) {
    int l = 0, r = arr.length - 1;
    while (l <= r) {
      int m = l + (r - l) / 2;
      if (arr[m] == t) return m;
      if (arr[m] < t) l = m + 1;
      else r = m - 1;
    }
    return -1;
  }
}`,
  Go:`func reverseString(s string) string {
  r := []rune(s)
  for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
    r[i], r[j] = r[j], r[i]
  }
  return string(r)
}`,
  C:`int binarySearch(int arr[], int n, int t) {
    int l = 0, r = n - 1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (arr[m] == t) return m;
        if (arr[m] < t) l = m + 1;
        else r = m - 1;
    }
    return -1;
}`,
  Rust:`fn is_palindrome(s: &str) -> bool {
    let c: Vec<char> = s.chars().collect();
    let n = c.len();
    for i in 0..n / 2 {
        if c[i] != c[n - 1 - i] {
            return false;
        }
    }
    true
}`,
  SQL:`SELECT u.name,
  COUNT(o.id) AS total_orders,
  SUM(o.amount) AS revenue
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.created_at >= '2024-01-01'
GROUP BY u.id
ORDER BY revenue DESC
LIMIT 10;`,
  HTML:`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Profile Card</title>
</head>
<body>
  <div class="card">
    <img src="avatar.png" alt="User">
    <h2>Jane Doe</h2>
    <p>Software Engineer</p>
    <button>Connect</button>
  </div>
</body>
</html>`,
  CSS:`.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
  background: #ffffff;
  transition: transform 0.2s ease;
}
.card:hover {
  transform: translateY(-4px);
}`,
  "C++":`#include <vector>
#include <algorithm>

int maxSubarraySum(std::vector<int>& nums) {
  int maxS = nums[0], curS = nums[0];
  for (int i = 1; i < nums.size(); i++) {
    curS = std::max(nums[i], curS + nums[i]);
    maxS = std::max(maxS, curS);
  }
  return maxS;
}`,
};

function buildPrompt(code, language, mode, task) {
  const mi = {
    beginner:"Explain simply for a beginner, use analogies.",
    intermediate:"Explain with standard programming concepts.",
    expert:"Deep technical analysis with design patterns and trade-offs.",
    interview:"Interview perspective: patterns, edge cases, follow-up Qs.",
    summary:"3-5 sentence concise summary only.",
  };
  const tp = {
    explain:`1. **Overview**: What does this code do?\n2. **Line-by-line**: Walk through each part.\n3. **Key concepts**: What concepts are used?\n4. **Time Complexity**: Big-O.\n5. **Space Complexity**: Memory.\n6. **Use case**: Where is this useful?\n\nMode: ${mi[mode]}`,
    debug:`1. **Bugs found**: Logical/runtime errors.\n2. **Syntax issues**: Any syntax problems.\n3. **Error-prone areas**: Parts that could fail.\n4. **Fixed code**: Corrected version.\n5. **Prevention**: How to avoid these issues.`,
    optimize:`1. **Performance**: What can be faster?\n2. **Memory**: Reduce memory usage?\n3. **Code quality**: Cleaner alternatives.\n4. **Best practices**: Standards being missed.\n5. **Optimized version**: Improved code.`,
    pseudocode:`1. **Pseudocode**: Clean language-agnostic pseudocode.\n2. **Flow**: Step-by-step logic description.\n3. **Algorithm**: Name it if it's a known algorithm.`,
  };
  return `You are an expert programming tutor. ${tp[task]}\n\nCode (${language}):\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\`\n\nUse markdown formatting.`;
}

function useTypewriter(text) {
  const [out, setOut] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    setOut("");
    if (!text) return;
    let i = 0;
    ref.current = setInterval(() => {
      i += 5;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(ref.current);
    }, 12);
    return () => clearInterval(ref.current);
  }, [text]);
  return out;
}

function renderInline(text, dark) {
  return text.split(/(\*\*.*?\*\*|`.*?`)/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**"))
      return <strong key={i} style={{fontWeight:600,color:dark?"#e2e8f0":"#111"}}>{p.slice(2,-2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`"))
      return <code key={i} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.87em",background:dark?"#1a1a2e":"#eff6ff",color:dark?"#93c5fd":"#2563eb",padding:"1px 6px",borderRadius:4}}>{p.slice(1,-1)}</code>;
    return p;
  });
}

function MarkdownResult({ text, dark }) {
  const lines = text.split("\n");
  const els = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const lang = l.slice(3).trim();
      const clines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) { clines.push(lines[i]); i++; }
      els.push(
        <div key={`c${i}`} style={{background:dark?"#0a0a14":"#f4f4f8",border:`1px solid ${dark?"#1e1e3a":"#e2e8f0"}`,borderRadius:8,padding:"12px 14px",margin:"8px 0",fontFamily:"'JetBrains Mono',monospace",fontSize:15,lineHeight:1.75,color:dark?"#c8d3e6":"#1e293b",overflowX:"auto"}}>
          {lang&&<div style={{fontSize:12,color:dark?"#3a3a5a":"#bbb",marginBottom:6,textTransform:"uppercase",letterSpacing:"0.08em"}}>{lang}</div>}
          <pre style={{margin:0,whiteSpace:"pre-wrap",wordBreak:"break-word"}}>{clines.join("\n")}</pre>
        </div>
      );
    } else if (l.startsWith("## ")) {
      els.push(<h3 key={i} style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:700,color:dark?"#e2e8f0":"#111",margin:"14px 0 4px",letterSpacing:"-0.02em"}}>{l.slice(3)}</h3>);
    } else if (l.startsWith("### ")) {
      els.push(<h4 key={i} style={{fontSize:13,fontWeight:600,color:dark?"#cbd5e1":"#222",margin:"10px 0 3px"}}>{l.slice(4)}</h4>);
    } else if (l.startsWith("- ")||l.startsWith("* ")) {
      els.push(<div key={i} style={{display:"flex",gap:7,alignItems:"flex-start",margin:"2px 0"}}><span style={{color:dark?"#3a3a5a":"#ccc",marginTop:"0.2em",flexShrink:0,fontSize:12}}>●</span><span style={{fontSize:15.5,lineHeight:1.65,color:dark?"#94a3b8":"#555"}}>{renderInline(l.slice(2),dark)}</span></div>);
    } else if (/^\d+\. /.test(l)) {
      const n=l.match(/^(\d+)\. /)[1];
      els.push(<div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",margin:"3px 0"}}><span style={{fontSize:10,fontWeight:700,color:"#3b82f6",minWidth:16,textAlign:"right",marginTop:"0.15em"}}>{n}.</span><span style={{fontSize:15.5,lineHeight:1.65,color:dark?"#94a3b8":"#555"}}>{renderInline(l.replace(/^\d+\. /,""),dark)}</span></div>);
    } else if (l.trim()==="") {
      els.push(<div key={i} style={{height:4}}/>);
    } else {
      els.push(<p key={i} style={{fontSize:15.5,lineHeight:1.7,color:dark?"#94a3b8":"#555",margin:"2px 0"}}>{renderInline(l,dark)}</p>);
    }
    i++;
  }
  return <div>{els}</div>;
}

function Nav({ page, setPage, dark, toggleDark }) {
  return (
    <div style={{
      height:52, display:"flex", alignItems:"center",
      padding:"0 32px", gap:8,
      borderBottom:`1px solid ${dark?"#111":"#e8e8e8"}`,
      background:dark?"#050505":"#ffffff",
      flexShrink:0, width:"100%",
    }}>
      <button onClick={()=>setPage("home")} style={{display:"flex",alignItems:"center",gap:7,background:"none",border:"none",cursor:"pointer",padding:0,marginRight:12}}>
        <div style={{width:26,height:26,borderRadius:6,background:dark?"#fff":"#000",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,color:dark?"#000":"#fff",fontWeight:800}}>◈</div>
        <span style={{fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontSize:14,color:dark?"#fff":"#000",letterSpacing:"-0.4px"}}>Codex AI</span>
      </button>
      {[
        {label:"Home",        pg:"home"},
        {label:"Playground",  pg:"playground"},
        {label:"How it works",pg:"howitworks"},
      ].map(({label,pg})=>(
        <button key={pg} onClick={()=>setPage(pg)} style={{
          background:page===pg?(dark?"#141414":"#f0f0f0"):"none",
          border:"none", borderRadius:7,
          padding:"5px 13px",
          fontSize:16, fontWeight:page===pg?600:400,
          color:page===pg?(dark?"#fff":"#000"):(dark?"#555":"#999"),
          cursor:"pointer", transition:"all 0.15s",
        }}>{label}</button>
      ))}
      <div style={{flex:1}}/>
      <button onClick={toggleDark} style={{
        background:dark?"#111":"#f4f4f4",
        border:`1px solid ${dark?"#222":"#e0e0e0"}`,
        borderRadius:7,padding:"5px 10px",
        cursor:"pointer",fontSize:13,lineHeight:1,
      }}>{dark?"☀":"◑"}</button>
    </div>
  );
}

function Home({ dark, setPage }) {
  const d = dark;
  const border = d ? "#161616" : "#e0e0e0";
  const pageBg = d ? "#050505" : "#ffffff";

  const feats = [
    {
      icon:"◈", title:"Deep Explanation",
      desc:"Line-by-line breakdowns with time & space complexity.",
      accent:"#3b82f6",
      iconBg:    d?"#0c1829":"#dbeafe",
      iconColor: d?"#3b82f6":"#2563eb",
      cardBg:    d?"#0a1628":"#f0f5ff",
      cardBorder:d?"#1a3a6a":"#bfdbfe",
    },
    {
      icon:"⬡", title:"Smart Debugging",
      desc:"Detect syntax errors and get corrected code instantly.",
      accent:"#f59e0b",
      iconBg:    d?"#1f1500":"#fef3c7",
      iconColor: d?"#f59e0b":"#d97706",
      cardBg:    d?"#1a1000":"#fffbeb",
      cardBorder:d?"#5a3600":"#fde68a",
    },
    {
      icon:"◇", title:"Optimization",
      desc:"Better logic, performance tips, cleaner patterns.",
      accent:"#22c55e",
      iconBg:    d?"#0b1f0b":"#dcfce7",
      iconColor: d?"#22c55e":"#16a34a",
      cardBg:    d?"#081808":"#f0fdf4",
      cardBorder:d?"#1a4d1a":"#bbf7d0",
    },
    {
      icon:"⬟", title:"Pseudocode",
      desc:"Convert any code into plain-English pseudocode.",
      accent:"#a78bfa",
      iconBg:    d?"#160d2a":"#ede9fe",
      iconColor: d?"#a78bfa":"#7c3aed",
      cardBg:    d?"#120920":"#f5f3ff",
      cardBorder:d?"#3d1878":"#ddd6fe",
    },
    {
      icon:"◉", title:"11 Languages",
      desc:"Python, JS, TS, Java, C, C++, Go, Rust, HTML, CSS, SQL.",
      accent:"#fb923c",
      iconBg:    d?"#1f0e00":"#ffedd5",
      iconColor: d?"#fb923c":"#ea580c",
      cardBg:    d?"#180c00":"#fff7ed",
      cardBorder:d?"#5a2a00":"#fed7aa",
    },
    {
      icon:"◎", title:"5 Modes",
      desc:"Beginner · Intermediate · Expert · Interview · Summary.",
      accent:"#22d3ee",
      iconBg:    d?"#001818":"#cffafe",
      iconColor: d?"#22d3ee":"#0891b2",
      cardBg:    d?"#001515":"#ecfeff",
      cardBorder:d?"#004444":"#a5f3fc",
    },
  ];

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", width:"100%", background: pageBg }}>
      <div style={{
        flexShrink:0,
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center",
        textAlign:"center",
        padding:"22px 40px 16px",
        borderBottom:`1px solid ${border}`,
        background: pageBg,
      }}>
        <div style={{
          display:"inline-flex", alignItems:"center", gap:7,
          background:d?"#0a0a0a":"#f7f7f7",
          border:`1px solid ${border}`,
          borderRadius:100, padding:"4px 14px",
          fontSize:14, fontWeight:500, color:d?"#777":"#555",
          marginBottom:14, letterSpacing:"0.01em",
        }}>
          <span style={{width:6,height:6,borderRadius:"50%",background:"#22c55e",display:"inline-block",flexShrink:0}}/>
          AI-powered code understanding
        </div>

        <h1 style={{
          fontFamily:"'DM Sans',sans-serif",
          fontSize:"clamp(2rem,3.2vw,3.2rem)",
          fontWeight:800, letterSpacing:"-0.045em", lineHeight:1.05,
          color:d?"#fff":"#000", margin:"0 0 10px",
        }}>
          Understand any code,{" "}
          <span style={{ background:"linear-gradient(130deg,#3b82f6 20%,#8b5cf6 80%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            instantly.
          </span>
        </h1>

        <p style={{
          fontSize:13.5, lineHeight:1.65, color:d?"#888":"#444",
          maxWidth:460, margin:"0 0 16px",
        }}>
          Paste any code snippet and get clear explanations, debugging help,<br/>
          optimization tips, and pseudocode — all in seconds.
        </p>

        <div style={{ display:"flex", gap:10, justifyContent:"center", marginBottom:14 }}>
          <button onClick={()=>setPage("playground")} style={{
            background:d?"#fff":"#000", color:d?"#000":"#fff",
            border:"none", borderRadius:8, padding:"9px 22px",
            fontSize:16, fontWeight:700, cursor:"pointer",
            letterSpacing:"-0.02em",
          }}>Try Playground →</button>
          <button onClick={()=>setPage("howitworks")} style={{
            background:"none", color:d?"#555":"#666",
            border:`1px solid ${border}`,
            borderRadius:8, padding:"9px 18px",
            fontSize:16, fontWeight:500, cursor:"pointer",
          }}>How it works</button>
        </div>

        <div style={{ display:"flex", flexWrap:"wrap", gap:5, justifyContent:"center" }}>
          {LANGUAGES.map(l=>(
            <span key={l} style={{
              background:d?"#0d0d0d":"#f0f0f0",
              border:`1px solid ${border}`,
              borderRadius:6, padding:"2px 9px",
              fontSize:15.5, fontWeight:500, color:d?"#555":"#444",
              fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.02em",
            }}>{l}</span>
          ))}
        </div>
      </div>

      <div style={{
        flex:1,
        display:"flex",
        alignItems:"stretch",
        padding:"14px 28px 16px",
        background: pageBg,
        minHeight:0,
      }}>
        <div style={{
          width:"100%",
          display:"grid",
          gridTemplateColumns:"repeat(3,1fr)",
          gridTemplateRows:"repeat(2,1fr)",
          gap:10,
        }}>
          {feats.map((f,i)=>(
            <div key={i}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
              onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}
              style={{
                background: f.cardBg,
                border: `1px solid ${f.cardBorder}`,
                borderRadius:12,
                padding:"0 18px",
                display:"flex",
                flexDirection:"row",
                alignItems:"center",
                gap:14,
                cursor:"default",
                transition:"transform 0.2s ease",
                position:"relative",
                overflow:"hidden",
              }}
            >
              <div style={{
                position:"absolute", top:-20, left:-20,
                width:70, height:70, borderRadius:"50%",
                background: f.accent + "18",
                pointerEvents:"none",
                filter:"blur(20px)",
              }}/>

              <div style={{
                width:42, height:42, borderRadius:10, flexShrink:0,
                background: f.iconBg,
                border:`1px solid ${f.accent}44`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:18, color: f.iconColor,
              }}>{f.icon}</div>

              <div style={{ flex:1, minWidth:0 }}>
                <div style={{
                  fontFamily:"'DM Sans',sans-serif",
                  fontSize:16, fontWeight:700,
                  color: d ? "#ffffff" : "#111111",
                  marginBottom:3, letterSpacing:"-0.01em",
                  whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                }}>{f.title}</div>
                <div style={{
                  fontSize:15.5, lineHeight:1.5,
                  color: d ? "#a0a0a0" : "#555555",
                  fontWeight:500,
                }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Playground({ dark }) {
  const [code, setCode]       = useState(SNIPPETS.Python);
  const [lang, setLang]       = useState("Python");
  const [mode, setMode]       = useState("beginner");
  const [task, setTask]       = useState("explain");
  const [result, setResult]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [copied, setCopied]   = useState(false);
  const displayed = useTypewriter(result);

  const onLang = l => { setLang(l); if(SNIPPETS[l])setCode(SNIPPETS[l]); setResult("");setError(""); };
  const onTask = t => { setTask(t); setResult("");setError(""); };

  
const analyze = useCallback(async () => {
  if (!code.trim()) return;

  setLoading(true);
  setResult("");
  setError("");

  try {
    const response = await fetch("http://localhost:5000/api/explain", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: buildPrompt(code, lang, mode, task),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Server error");
    }

    if (data.result) {
      setResult(data.result);
    } else {
      setError("No response. Try again.");
    }

  } catch (error) {
    console.error("Analysis error:", error);
    setError(error.message || "Connection failed. Check backend.");

  } finally {
    setLoading(false);
  }
}, [code, lang, mode, task]);


  const copy=()=>{ navigator.clipboard.writeText(result); setCopied(true); setTimeout(()=>setCopied(false),2000); };

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minHeight:0}}>
      <div style={{
        display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",
        padding:"10px 24px",
        borderBottom:`1px solid ${dark?"#111":"#e8e8e8"}`,
        flexShrink:0,
      }}>
        <div style={{position:"relative"}}>
          <select value={lang} onChange={e=>onLang(e.target.value)} style={{
            appearance:"none",
            background:dark?"#0c0c0c":"#f8f8f8",
            border:`1px solid ${dark?"#1e1e1e":"#e0e0e0"}`,
            borderRadius:8,padding:"6px 32px 6px 12px",
            fontSize:16,fontWeight:600,
            color:dark?"#e2e8f0":"#111",
            cursor:"pointer",outline:"none",
          }}>
            {LANGUAGES.map(l=><option key={l} value={l}>{l}</option>)}
          </select>
          <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",fontSize:9,color:dark?"#555":"#aaa"}}>▾</span>
        </div>
        <div style={{
          display:"flex",gap:3,
          background:dark?"#080808":"#f4f4f4",
          border:`1px solid ${dark?"#161616":"#e8e8e8"}`,
          borderRadius:9,padding:"3px",
        }}>
          {MODES.map(m=>(
            <button key={m.id} onClick={()=>setMode(m.id)} style={{
              background:mode===m.id?(dark?"#1c1c1c":"#fff"):"transparent",
              color:mode===m.id?(dark?"#fff":"#000"):(dark?"#3a3a3a":"#bbb"),
              border:mode===m.id?`1px solid ${dark?"#2a2a2a":"#e0e0e0"}`:"1px solid transparent",
              borderRadius:7,padding:"4px 11px",
              fontSize:16,fontWeight:mode===m.id?600:400,
              cursor:"pointer",transition:"all 0.15s",whiteSpace:"nowrap",
            }}>{m.icon} {m.label}</button>
          ))}
        </div>
        <div style={{flex:1}}/>
        <button onClick={analyze} disabled={loading||!code.trim()} style={{
          background:loading||!code.trim()?(dark?"#111":"#f0f0f0"):(dark?"#fff":"#000"),
          color:loading||!code.trim()?(dark?"#333":"#bbb"):(dark?"#000":"#fff"),
          border:"none",borderRadius:8,
          padding:"7px 22px",
          fontSize:13,fontWeight:700,
          cursor:loading||!code.trim()?"not-allowed":"pointer",
          transition:"all 0.2s",letterSpacing:"-0.01em",
        }}>
          {loading?"Analyzing…":`${TASKS.find(t2=>t2.id===task)?.label} →`}
        </button>
      </div>

      <div style={{
        display:"flex",
        borderBottom:`1px solid ${dark?"#111":"#e8e8e8"}`,
        padding:"0 24px",flexShrink:0,
      }}>
        {TASKS.map(t=>(
          <button key={t.id} onClick={()=>onTask(t.id)} style={{
            background:"transparent",border:"none",
            borderBottom:task===t.id?`2px solid ${dark?"#fff":"#000"}`:"2px solid transparent",
            padding:"8px 18px",
            fontSize:16,fontWeight:task===t.id?600:400,
            color:task===t.id?(dark?"#fff":"#000"):(dark?"#2a2a2a":"#bbb"),
            cursor:"pointer",transition:"all 0.15s",marginBottom:"-1px",
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{
        flex:1,display:"grid",gridTemplateColumns:"1fr 1fr",
        minHeight:0,
        borderTop:`1px solid ${dark?"#111":"#e8e8e8"}`,
      }}>
        <div style={{
          display:"flex",flexDirection:"column",
          borderRight:`1px solid ${dark?"#111":"#e8e8e8"}`,
          background:dark?"#070707":"#ffffff",
          minHeight:0,
        }}>
          <div style={{
            padding:"8px 16px",
            borderBottom:`1px solid ${dark?"#0e0e0e":"#f0f0f0"}`,
            display:"flex",alignItems:"center",justifyContent:"space-between",
            flexShrink:0,
          }}>
            <span style={{fontSize:14,fontWeight:600,color:dark?"#2a2a2a":"#bbb",letterSpacing:"0.1em",textTransform:"uppercase"}}>Input</span>
            <button onClick={()=>{setCode("");setResult("");setError("");}} style={{background:"none",border:"none",cursor:"pointer",fontSize:14,color:dark?"#2a2a2a":"#bbb",padding:"1px 6px"}}>Clear</button>
          </div>
          <textarea
            value={code}
            onChange={e=>setCode(e.target.value)}
            placeholder="Paste your code here…"
            spellCheck={false}
            style={{
              flex:1,padding:"14px 16px",
              background:"transparent",border:"none",outline:"none",resize:"none",
              fontFamily:"'JetBrains Mono','Fira Code',monospace",
              fontSize:11,lineHeight:1.75,
              color:dark?"#c8d3e6":"#1a1a1a",
              minHeight:0,
            }}
          />
        </div>
        <div style={{
          display:"flex",flexDirection:"column",
          background:dark?"#050505":"#fafafa",
          minHeight:0,
        }}>
          <div style={{
            padding:"8px 16px",
            borderBottom:`1px solid ${dark?"#0e0e0e":"#f0f0f0"}`,
            display:"flex",alignItems:"center",justifyContent:"space-between",
            flexShrink:0,
          }}>
            <span style={{fontSize:14,fontWeight:600,color:dark?"#2a2a2a":"#bbb",letterSpacing:"0.1em",textTransform:"uppercase"}}>AI Analysis</span>
            {result&&(
              <button onClick={copy} style={{background:"none",border:"none",cursor:"pointer",fontSize:15,color:copied?"#22c55e":(dark?"#2a2a2a":"#bbb"),padding:"1px 6px",transition:"color 0.2s"}}>
                {copied?"✓ Copied":"Copy"}
              </button>
            )}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"14px 16px",minHeight:0}}>
            {loading&&(
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {[100,72,88,56,40].map((w,i)=>(
                  <div key={i} style={{height:10,borderRadius:5,width:`${w}%`,background:dark?"#111":"#ebebeb",animation:"pulse 1.6s ease-in-out infinite",animationDelay:`${i*0.1}s`}}/>
                ))}
                <p style={{fontSize:11.5,color:dark?"#2a2a2a":"#bbb",marginTop:6}}>Analyzing {lang} code…</p>
              </div>
            )}
            {error&&<div style={{padding:"10px 14px",background:"rgba(239,68,68,0.08)",border:"1px solid rgba(239,68,68,0.18)",borderRadius:7,fontSize:14.5,color:"#f87171"}}>{error}</div>}
            {!loading&&!error&&displayed&&<MarkdownResult text={displayed} dark={dark}/>}
            {!loading&&!error&&!displayed&&(
              <div style={{height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,textAlign:"center"}}>
                <div style={{fontSize:32,color:dark?"#1c1c1c":"#d0d0d0"}}>◈</div>
                <p style={{fontSize:12,maxWidth:180,lineHeight:1.65,margin:0,color:dark?"#222":"#bbb"}}>
                  Hit "{TASKS.find(t2=>t2.id===task)?.label} →" to analyze your code
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HowItWorks({ dark, setPage }) {
  const steps = [
    {
      n: "01",
      icon: "📋",
      title: "Paste your code",
      desc: "Drop any snippet — 11 languages supported. The editor preserves formatting and indentation exactly as you paste it.",
      color: "#2563eb",
      bg: dark ? "#0f172a" : "#eff6ff",
    },
    {
      n: "02",
      icon: "⚙️",
      title: "Pick a mode",
      desc: "Choose Beginner, Intermediate, Expert or Interview mode based on how deep you want the explanation.",
      color: "#16a34a",
      bg: dark ? "#052e16" : "#f0fdf4",
    },
    {
      n: "03",
      icon: "📝",
      title: "Select a task",
      desc: "Explain, Debug, Optimize or convert your code into simple pseudocode instantly.",
      color: "#7c3aed",
      bg: dark ? "#2e1065" : "#f5f3ff",
    },
    {
      n: "04",
      icon: "✨",
      title: "AI analyzes",
      desc: "The AI studies your logic, syntax, structure and patterns to generate detailed explanations.",
      color: "#ca8a04",
      bg: dark ? "#422006" : "#fefce8",
    },
    {
      n: "05",
      icon: "📚",
      title: "Learn & iterate",
      desc: "Read the explanation, improve your understanding and re-run with different modes anytime.",
      color: "#dc2626",
      bg: dark ? "#450a0a" : "#fef2f2",
    },
  ];

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        background: dark ? "#050505" : "#f8fafc",
        padding: "20px 40px",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1.5fr",
          gap: "40px",
          alignItems: "center",
        }}
      >
        {/* LEFT SIDE */}
        <div>
          <p
            style={{
              color: "#2563eb",
              fontWeight: 700,
              fontSize: "15px",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginBottom: "18px",
            }}
          >
            HOW IT WORKS
          </p>

          <h1
            style={{
              fontSize: "52px",
              lineHeight: 1,
              fontWeight: 800,
              letterSpacing: "-0.05em",
              margin: 0,
              color: dark ? "#ffffff" : "#0f172a",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            From paste to understanding
          </h1>

          <div
            style={{
              width: "80px",
              height: "4px",
              background: "#2563eb",
              borderRadius: "999px",
              margin: "35px 0",
            }}
          />

          <p
            style={{
              fontSize: "22px",
              lineHeight: 1.8,
              color: dark ? "#94a3b8" : "#475569",
              maxWidth: "520px",
              marginBottom: "40px",
            }}
          >
            A five-step intelligent workflow that transforms raw code into
            clear, structured explanations in seconds.
          </p>

          <button
            onClick={() => setPage("playground")}
            style={{
              background: dark ? "#ffffff" : "#000000",
              color: dark ? "#000000" : "#ffffff",
              border: "none",
              padding: "18px 34px",
              borderRadius: "14px",
              fontSize: "18px",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: dark
                ? "0 10px 30px rgba(255,255,255,0.08)"
                : "0 10px 30px rgba(0,0,0,0.12)",
              transition: "0.2s",
            }}
          >
            Open Playground →
          </button>
        </div>

        {/* RIGHT SIDE */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Vertical Line */}
          <div
            style={{
              position: "absolute",
              left: "34px",
              top: "20px",
              bottom: "20px",
              width: "3px",
              background: dark ? "#1e293b" : "#cbd5e1",
            }}
          />

          {steps.map((step, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                gap: "28px",
                alignItems: "center",
                position: "relative",
                zIndex: 2,
              }}
            >
              {/* NUMBER */}
              <div
                style={{
                  minWidth: "52px",
                  height: "52px",
                  borderRadius: "999px",
                  background: "#2563eb",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "22px",
                  boxShadow: "0 10px 25px rgba(37,99,235,0.35)",
                }}
              >
                {step.n}
              </div>

              {/* CARD */}
              <div
                style={{
                  flex: 1,
                  background: dark ? "#0b0b0b" : "#ffffff",
                  border: `1px solid ${
                    dark ? "#161616" : "#e2e8f0"
                  }`,
                  borderRadius: "22px",
                  padding: "18px",
                  boxShadow: dark
                    ? "0 0 0 rgba(0,0,0,0)"
                    : "0 10px 30px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      width: "62px",
                      height: "62px",
                      borderRadius: "18px",
                      background: step.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "28px",
                    }}
                  >
                    {step.icon}
                  </div>

                  <h3
                    style={{
                      margin: 0,
                      fontSize: "22px",
                      fontWeight: 700,
                      color: dark ? "#ffffff" : "#0f172a",
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {step.title}
                  </h3>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    lineHeight: 1.9,
                    color: dark ? "#94a3b8" : "#475569",
                  }}
                >
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Tip */}
      <div
        style={{
          marginTop: "70px",
          background: dark ? "#0b0b0b" : "#ffffff",
          border: `1px solid ${dark ? "#161616" : "#e2e8f0"}`,
          borderRadius: "22px",
          padding: "24px 30px",
          display: "flex",
          alignItems: "center",
          gap: "18px",
          maxWidth: "1400px",
          marginInline: "auto",
        }}
      >
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "999px",
            background: dark ? "#111827" : "#eff6ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "26px",
          }}
        >
          💡
        </div>

        <p
          style={{
            margin: 0,
            fontSize: "18px",
            lineHeight: 1.8,
            color: dark ? "#cbd5e1" : "#334155",
          }}
        >
          <strong>Tip:</strong> Add edge cases, expected output or constraints
          in comments above your code to get more accurate explanations.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [page, setPage] = useState("home");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;}
        html,body,#root{margin:0;padding:0;height:100%;width:100%;overflow:hidden;}
        @keyframes pulse{0%,100%{opacity:0.25;}50%{opacity:1;}}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:${dark?"#1e1e1e":"#e0e0e0"};border-radius:3px;}
        select option{background:${dark?"#0c0c0c":"#fff"};color:${dark?"#e2e8f0":"#111"};}
        textarea::placeholder{color:${dark?"#1e1e1e":"#d0d0d0"};}
      `}</style>
      <div style={{
        display:"flex",flexDirection:"column",
        height:"100vh",width:"100vw",overflow:"hidden",
        position:"fixed",top:0,left:0,right:0,bottom:0,
        background:dark?"#050505":"#ffffff",
        fontFamily:"'DM Sans',-apple-system,sans-serif",
        color:dark?"#fff":"#000",
        transition:"background 0.3s,color 0.3s",
      }}>
        <Nav page={page} setPage={setPage} dark={dark} toggleDark={()=>setDark(d=>!d)}/>
        {page==="home"        && <Home dark={dark} setPage={setPage}/>}
        {page==="playground"  && <Playground dark={dark}/>}
        {page==="howitworks"  && <HowItWorks dark={dark} setPage={setPage}/>}
      </div>
    </>
  );
}
