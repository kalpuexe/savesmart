import { useState, useEffect, useRef, useMemo, useCallback } from "react";

/*
  SAVESMART v2 — Matching uploaded design system exactly
  Screens: Welcome → Step1(Location) → Step2(Income) → Step3(Expenses) → Step4(Goals) → Summary → Success → Dashboard
*/

const C={
  bg:"#080810",card:"#0F0F1A",card2:"#131320",
  border:"rgba(255,255,255,0.06)",borderActive:"rgba(0,232,198,0.25)",
  text:"#E8E8F0",sub:"#8888A0",dim:"#4A4A60",faint:"#1E1E2E",
  cyan:"#00E8C6",purple:"#8B5CF6",pink:"#D946EF",
  danger:"#F43F5E",warn:"#F59E0B",
  grad:"linear-gradient(135deg,#8B5CF6,#00E8C6)",
  gradBtn:"linear-gradient(135deg,#8B5CF6 0%,#00E8C6 100%)",
};
const fmt=n=>"\u20B9"+Math.abs(Math.round(n)).toLocaleString("en-IN");

// Categorizer
const CATS=[
  {k:["rent","pg","paying guest","landlord","housing","flat","room","hostel"],c:"Need - Rent"},
  {k:["petrol","fuel","diesel","gas station","indian oil","transport","auto","uber","ola","metro","bus","rapido","cab"],c:"Need - Transport"},
  {k:["recharge","jio","airtel","vi","bsnl","wifi","internet","broadband","data"],c:"Need - Data"},
  {k:["electricity","water bill","gas bill","utility","maintenance","society"],c:"Need - Utilities"},
  {k:["emi","loan","insurance","premium","lic","sip","mutual fund"],c:"Need - EMI"},
  {k:["medicine","pharmacy","medical","hospital","doctor","dental","clinic","root canal","surgery","emergency","accident","health"],c:"Emergency"},
  {k:["starbucks","cafe","coffee","chaayos","third wave","barista","bakery","blue oven"],c:"Want - Cafe"},
  {k:["zomato","swiggy","food","dominos","pizza","burger","restaurant","dining","biryani","eat","kfc","mcdonald","lunch","dinner","breakfast"],c:"Want - Food"},
  {k:["amazon","flipkart","myntra","shopping","mall","kurti","clothes","shoes","earring","jewel","watch","stylus","gadget","meesho","ajio"],c:"Want - Shopping"},
  {k:["movie","netflix","hotstar","spotify","bookmyshow","concert","entertainment","game","steam","disney","subscription"],c:"Want - Entertainment"},
  {k:["gym","cult","fitness","yoga","sports","membership","workout"],c:"Want - Fitness"},
  {k:["education","course","udemy","book","tuition","coaching","school","college","exam"],c:"Want - Education"},
  {k:["zepto","blinkit","instamart","bigbasket","supermarket","grocery","dmart"],c:"Buffer - Grocery"},
  {k:["chai","tea","tapri","snack","chips","cold drink"],c:"Buffer - Chai"},
  {k:["salary","income","payment received","freelance","credit","stipend","bonus","refund","cashback"],c:"Income"},
];
function catg(d){const l=d.toLowerCase();for(const r of CATS)if(r.k.some(k=>l.includes(k)))return r.c;return"Want - Other";}
function bkt(c){if(!c)return"Other";const s=c.toLowerCase();return s.startsWith("income")?"Income":s.startsWith("need")?"Need":s.startsWith("want")?"Want":s.startsWith("buffer")?"Buffer":s==="emergency"?"Emergency":"Other";}
function subC(c){const p=(c||"").split(" - ");return p.length>1?p[1]:p[0];}

// Shared
const CITIES=["Mumbai","Delhi","Bangalore","Ahmedabad","Pune","Chennai","Hyderabad","Kolkata","Jaipur","Lucknow","Indore","Surat","Other"];
const OCCUPATIONS=["Student","Working professional","Freelancer","Business owner","Homemaker","Other"];
const AVATARS=["👩‍💻","👨‍💼","👩‍🎨","🐱","🦊"];
const GOAL_TYPES=[{l:"New Phone",e:"📱"},{l:"Bike",e:"🏍️"},{l:"Vacation",e:"✈️"},{l:"Education",e:"🎓"},{l:"House",e:"🏠"},{l:"Wedding",e:"💍"},{l:"Car",e:"🚗"},{l:"Emergency Fund",e:"🛡️"},{l:"Invest",e:"📈"}];
const UPI_APPS=["GPay","PhonePe","Paytm","Other"];
const NOTIF_OPTS=[{l:"Weekly reports",e:"📊"},{l:"Budget alerts",e:"🔺"},{l:"AI tips",e:"💡"}];

const css=`
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
*{margin:0;padding:0;box-sizing:border-box;}
body{background:${C.bg};}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideR{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideL{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes scaleIn{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}
@keyframes checkPop{0%{transform:scale(0)}50%{transform:scale(1.2)}100%{transform:scale(1)}}
input:focus,select:focus,textarea:focus{border-color:${C.cyan}44!important;outline:none;}
input::placeholder,textarea::placeholder{color:${C.dim};}
select{cursor:pointer;}
select option{background:${C.card};color:${C.text};}
input[type="range"]{-webkit-appearance:none;width:100%;height:6px;border-radius:3px;background:${C.faint};outline:none;}
input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:${C.cyan};border:3px solid ${C.bg};cursor:pointer;box-shadow:0 0 10px ${C.cyan}44;}
input[type="date"]{color-scheme:dark;}
`;

const inputS={width:"100%",background:C.card2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",color:C.text,fontSize:15,fontFamily:"'Outfit',sans-serif",outline:"none",boxSizing:"border-box"};
const cardS={background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"20px"};
const labelS={fontSize:11,fontWeight:600,color:C.sub,textTransform:"uppercase",letterSpacing:1.5,marginBottom:10,display:"flex",alignItems:"center",gap:6};

function Chip({label,emoji,selected,onClick}){
  return <button onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:20,border:`1px solid ${selected?C.cyan+"44":C.border}`,background:selected?C.cyan+"0C":"transparent",color:selected?C.text:C.sub,fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}>{emoji&&<span style={{fontSize:14}}>{emoji}</span>}{label}</button>;
}

function ProgressBar({step,total}){
  return <div style={{display:"flex",gap:6,marginBottom:24}}>{Array.from({length:total},(_, i)=><div key={i} style={{flex:1,height:4,borderRadius:2,background:i<step?C.cyan:i===step?C.purple:C.faint,transition:"all .4s"}}/>)}</div>;
}

function NavButtons({onBack,onNext,nextLabel,nextDisabled,showBack=true}){
  return <div style={{display:"flex",gap:10,padding:"16px 0 24px"}}>{showBack&&<button onClick={onBack} style={{flex:"0 0 140px",background:C.card2,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px",color:C.sub,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>&larr; Back</button>}<button onClick={onNext} disabled={nextDisabled} style={{flex:1,background:nextDisabled?"rgba(139,92,246,0.15)":C.gradBtn,color:nextDisabled?C.dim:"#000",border:"none",padding:"14px",borderRadius:14,fontWeight:700,fontSize:15,cursor:nextDisabled?"not-allowed":"pointer",fontFamily:"inherit",transition:"opacity .2s"}}>{nextLabel||"Next →"}</button></div>;
}

/* ═══════════════ WELCOME SCREEN ═══════════════ */
function Welcome({onNext}){
  const[name,setName]=useState("");
  const[email,setEmail]=useState("");
  const[phone,setPhone]=useState("");
  const[dob,setDob]=useState("");
  const[avatar,setAvatar]=useState(0);

  return <div style={{animation:"fadeUp .5s ease both"}}>
    <ProgressBar step={0} total={6}/>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:600,color:C.cyan,marginBottom:4}}>WELCOME</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:C.text,marginBottom:4}}>Hey there! 👋</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:28,lineHeight:1.6}}>We'll ask a few quick questions to personalise your SaveSmart experience. Takes about 2 minutes.</div>

    <div style={cardS}>
      <div style={labelS}><span>👤</span> FULL NAME</div>
      <input type="text" placeholder="e.g. Zara Nova" value={name} onChange={e=>setName(e.target.value)} style={{...inputS,marginBottom:18}} />

      <div style={labelS}><span>📧</span> EMAIL</div>
      <input type="email" placeholder="zara@example.com" value={email} onChange={e=>setEmail(e.target.value)} style={{...inputS,marginBottom:18}} />

      <div style={labelS}><span>📱</span> PHONE</div>
      <input type="tel" placeholder="+91 98765 43210" value={phone} onChange={e=>setPhone(e.target.value)} style={{...inputS,marginBottom:18}} />

      <div style={labelS}><span>🎂</span> DATE OF BIRTH</div>
      <input type="date" value={dob} onChange={e=>setDob(e.target.value)} style={{...inputS}} />
    </div>

    <div style={{marginTop:20}}>
      <div style={labelS}><span>😊</span> PICK YOUR AVATAR</div>
      <div style={{display:"flex",gap:10}}>
        {AVATARS.map((a,i)=><button key={i} onClick={()=>setAvatar(i)} style={{width:48,height:48,borderRadius:"50%",border:avatar===i?`2px solid ${C.cyan}`:`2px solid ${C.border}`,background:avatar===i?C.cyan+"12":C.card2,fontSize:22,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}>{a}</button>)}
      </div>
    </div>

    <div style={{padding:"16px 0 24px",marginTop:8}}>
      <button onClick={()=>onNext({name:name.trim()||"User",email,phone,dob,avatar:AVATARS[avatar]})} disabled={!name.trim()} style={{width:"100%",background:!name.trim()?"rgba(139,92,246,0.15)":C.gradBtn,color:!name.trim()?C.dim:"#000",border:"none",padding:"15px",borderRadius:14,fontWeight:700,fontSize:16,cursor:name.trim()?"pointer":"not-allowed",fontFamily:"inherit"}}>Get Started →</button>
    </div>
  </div>;
}

/* ═══════════════ STEP 1: LOCATION ═══════════════ */
function Step1({data,onNext,onBack}){
  const[city,setCity]=useState(data.city||"");
  const[occupation,setOccupation]=useState(data.occupation||"");
  const[living,setLiving]=useState(data.living||"");

  return <div style={{animation:"slideR .4s ease both"}}>
    <ProgressBar step={1} total={6}/>
    <div style={{fontSize:13,fontWeight:600,color:C.cyan,marginBottom:4}}>STEP 1 OF 5</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,marginBottom:4}}>Where do you live? 🏙️</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:28}}>This helps us give you city-specific cost-of-living advice.</div>

    <div style={cardS}>
      <div style={labelS}><span>📍</span> CITY</div>
      <select value={city} onChange={e=>setCity(e.target.value)} style={{...inputS,marginBottom:18}}><option value="">Select your city</option>{CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select>

      <div style={labelS}><span>💼</span> OCCUPATION</div>
      <select value={occupation} onChange={e=>setOccupation(e.target.value)} style={{...inputS,marginBottom:18}}><option value="">What do you do?</option>{OCCUPATIONS.map(o=><option key={o} value={o}>{o}</option>)}</select>

      <div style={labelS}><span>🏠</span> LIVING SITUATION</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
        {[{l:"With family",e:"👨‍👩‍👧"},{l:"PG / Hostel",e:"🏢"},{l:"Rented flat",e:"🏠"},{l:"Own house",e:"🏡"}].map(o=><Chip key={o.l} label={o.l} emoji={o.e} selected={living===o.l} onClick={()=>setLiving(o.l)}/>)}
      </div>
    </div>

    <NavButtons onBack={onBack} onNext={()=>onNext({city,occupation,living})} nextDisabled={!city}/>
  </div>;
}

/* ═══════════════ STEP 2: INCOME ═══════════════ */
function Step2({data,onNext,onBack}){
  const[income,setIncome]=useState(data.income||25000);
  const[incomeType,setIncomeType]=useState(data.incomeType||"Fixed salary");
  const[upiApp,setUpiApp]=useState(data.upiApp||"GPay");

  return <div style={{animation:"slideR .4s ease both"}}>
    <ProgressBar step={2} total={6}/>
    <div style={{fontSize:13,fontWeight:600,color:C.cyan,marginBottom:4}}>STEP 2 OF 5</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,marginBottom:4}}>What's your income? 💰</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:28}}>Don't worry, this stays private. We use it to create your smart budget.</div>

    <div style={cardS}>
      <div style={labelS}><span>💵</span> MONTHLY INCOME (AFTER TAX)</div>
      <div style={{textAlign:"center",fontSize:32,fontWeight:800,color:C.text,fontFamily:"'Outfit',sans-serif",marginBottom:16}}>{fmt(income)}</div>
      <input type="range" min={5000} max={300000} step={1000} value={income} onChange={e=>setIncome(parseInt(e.target.value))} />
      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.dim,marginTop:6}}><span>₹5K</span><span>₹1.5L</span><span>₹3L+</span></div>
    </div>

    <div style={{...cardS,marginTop:14}}>
      <div style={labelS}><span>📊</span> INCOME TYPE</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:18}}>
        {[{l:"Fixed salary",e:"🏢"},{l:"Variable",e:"📈"},{l:"Freelance",e:"🎯"},{l:"Stipend",e:"🎓"}].map(o=><Chip key={o.l} label={o.l} emoji={o.e} selected={incomeType===o.l} onClick={()=>setIncomeType(o.l)}/>)}
      </div>

      <div style={labelS}><span>💳</span> PRIMARY UPI APP</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
        {UPI_APPS.map(a=><Chip key={a} label={a} emoji={a==="GPay"?"💚":a==="PhonePe"?"💜":a==="Paytm"?"💙":"❤️"} selected={upiApp===a} onClick={()=>setUpiApp(a)}/>)}
      </div>
    </div>

    <NavButtons onBack={onBack} onNext={()=>onNext({income,incomeType,upiApp})}/>
  </div>;
}

/* ═══════════════ STEP 3: EXPENSES ═══════════════ */
function Step3({data,onNext,onBack}){
  const cats=[
    {key:"rent",label:"Rent / PG",emoji:"🏠",ph:"10000"},
    {key:"food",label:"Food & Dining",emoji:"🍔",ph:"3000"},
    {key:"transport",label:"Transport / Fuel",emoji:"🚗",ph:"0"},
    {key:"shopping",label:"Shopping",emoji:"🛍️",ph:"0"},
    {key:"subscriptions",label:"Subscriptions",emoji:"📱",ph:"0"},
    {key:"entertainment",label:"Entertainment",emoji:"🎬",ph:"0"},
    {key:"health",label:"Health / Medical",emoji:"💊",ph:"0"},
    {key:"education",label:"Education",emoji:"📚",ph:"0"},
  ];
  const[vals,setVals]=useState(data.expenses||{});
  const set=(k,v)=>setVals(p=>({...p,[k]:v}));
  const total=Object.values(vals).reduce((s,v)=>s+parseFloat(v||0),0);

  return <div style={{animation:"slideR .4s ease both"}}>
    <ProgressBar step={3} total={6}/>
    <div style={{fontSize:13,fontWeight:600,color:C.cyan,marginBottom:4}}>STEP 3 OF 5</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,marginBottom:4}}>Typical monthly expenses 📋</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:24}}>Rough estimates are fine — our AI will fine-tune these from your real transactions.</div>

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
      {cats.map(c=>{
        const hasVal=parseFloat(vals[c.key]||0)>0;
        return <div key={c.key} style={{background:C.card,border:`1px solid ${hasVal?C.cyan+"20":C.border}`,borderRadius:14,padding:"14px 16px"}}>
          <div style={{fontSize:20,marginBottom:6}}>{c.emoji}</div>
          <div style={{fontSize:13,fontWeight:600,color:C.text,marginBottom:8}}>{c.label}</div>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.dim,fontSize:13}}>₹</span>
            <input type="number" placeholder={c.ph} value={vals[c.key]||""} onChange={e=>set(c.key,e.target.value)} style={{...inputS,paddingLeft:24,padding:"10px 12px 10px 24px",fontSize:14,background:C.card2}} />
          </div>
        </div>;
      })}
    </div>

    {total>0&&<div style={{padding:"10px 16px",borderRadius:12,background:total>(data.income||25000)?C.danger+"0A":C.cyan+"0A",border:`1px solid ${total>(data.income||25000)?C.danger+"15":C.cyan+"15"}`,textAlign:"center",fontSize:14}}>
      <span style={{color:C.sub}}>Total estimated: </span>
      <span style={{fontWeight:700,color:total>(data.income||25000)?C.danger:C.cyan}}>{fmt(total)}</span>
      <span style={{color:C.sub}}> / {fmt(data.income||25000)}</span>
    </div>}

    <NavButtons onBack={onBack} onNext={()=>onNext({expenses:vals,totalExpenses:total})}/>
  </div>;
}

/* ═══════════════ STEP 4: GOALS ═══════════════ */
function Step4({data,onNext,onBack}){
  const[selected,setSelected]=useState(data.goalTypes||[]);
  const[goalAmt,setGoalAmt]=useState(data.goalAmount||"");
  const[goalDate,setGoalDate]=useState(data.goalDate||"");
  const[savingsComfort,setSavingsComfort]=useState(data.savingsComfort||5000);
  const toggle=l=>setSelected(p=>p.includes(l)?p.filter(x=>x!==l):[...p,l]);

  return <div style={{animation:"slideR .4s ease both"}}>
    <ProgressBar step={4} total={6}/>
    <div style={{fontSize:13,fontWeight:600,color:C.cyan,marginBottom:4}}>STEP 4 OF 5</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,marginBottom:4}}>What are you saving for? 🎯</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:24}}>Pick one or more goals. We'll track them and project your timeline.</div>

    <div style={cardS}>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
        {GOAL_TYPES.map(g=><Chip key={g.l} label={g.l} emoji={g.e} selected={selected.includes(g.l)} onClick={()=>toggle(g.l)}/>)}
      </div>

      <div style={labelS}><span>🎯</span> PRIMARY GOAL AMOUNT</div>
      <div style={{position:"relative",marginBottom:18}}>
        <input type="number" placeholder="e.g. 70000" value={goalAmt} onChange={e=>setGoalAmt(e.target.value)} style={inputS} />
      </div>

      <div style={labelS}><span>📅</span> TARGET DATE</div>
      <input type="date" value={goalDate} onChange={e=>setGoalDate(e.target.value)} style={{...inputS}} />
    </div>

    <div style={{...cardS,marginTop:14}}>
      <div style={labelS}><span>💡</span> SAVINGS COMFORT</div>
      <div style={{fontSize:13,color:C.sub,marginBottom:12}}>How much can you realistically save each month?</div>
      <div style={{textAlign:"center",fontSize:28,fontWeight:800,color:C.cyan,fontFamily:"'Outfit',sans-serif",marginBottom:14}}>{fmt(savingsComfort)}</div>
      <input type="range" min={500} max={Math.max(data.income||25000,1000)} step={500} value={savingsComfort} onChange={e=>setSavingsComfort(parseInt(e.target.value))} />
      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.dim,marginTop:6}}><span>₹500</span><span>₹50K</span><span>₹1L</span></div>
    </div>

    <NavButtons onBack={onBack} onNext={()=>onNext({goalTypes:selected,goalAmount:parseFloat(goalAmt||0),goalDate,savingsComfort})} nextDisabled={selected.length===0}/>
  </div>;
}

/* ═══════════════ STEP 5: SUMMARY ═══════════════ */
function Summary({data,onNext,onBack}){
  const[notifs,setNotifs]=useState(["Weekly reports"]);
  const toggleN=l=>setNotifs(p=>p.includes(l)?p.filter(x=>x!==l):[...p,l]);

  const rows=[
    {l:"Name",v:data.name},
    {l:"City",v:data.city||"—"},
    {l:"Occupation",v:data.occupation||"—"},
    {l:"Monthly Income",v:fmt(data.income||0),highlight:true},
    {l:"Savings Target",v:`${fmt(data.savingsComfort||0)}/mo`,highlight:true},
    {l:"Goals",v:(data.goalTypes||[]).join(", ")||"—"},
  ];

  return <div style={{animation:"slideR .4s ease both"}}>
    <ProgressBar step={5} total={6}/>
    <div style={{fontSize:13,fontWeight:600,color:C.cyan,marginBottom:4}}>ALMOST DONE</div>
    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,marginBottom:4}}>Looking great! ✨</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:24}}>Here's a summary. You can always change this later in Settings.</div>

    <div style={{display:"flex",flexDirection:"column",gap:2,marginBottom:20}}>
      {rows.map((r,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 16px",background:C.card,border:`1px solid ${C.border}`,borderRadius:i===0?"14px 14px 2px 2px":i===rows.length-1?"2px 2px 14px 14px":"2px"}}>
        <span style={{fontSize:14,color:C.sub}}>{r.l}</span>
        <span style={{fontSize:14,fontWeight:r.highlight?700:500,color:r.highlight?C.cyan:C.text}}>{r.v}</span>
      </div>)}
    </div>

    <div style={cardS}>
      <div style={labelS}><span>🔔</span> SMART NOTIFICATIONS</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
        {NOTIF_OPTS.map(n=><Chip key={n.l} label={n.l} emoji={n.e} selected={notifs.includes(n.l)} onClick={()=>toggleN(n.l)}/>)}
      </div>
    </div>

    <NavButtons onBack={onBack} onNext={()=>onNext({notifs})} nextLabel="Launch SaveSmart 🚀"/>
  </div>;
}

/* ═══════════════ SUCCESS SCREEN ═══════════════ */
function Success({data,onDashboard}){
  const[show,setShow]=useState(false);
  useEffect(()=>{setTimeout(()=>setShow(true),300);},[]);

  return <div style={{minHeight:"80vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"40px 20px"}}>
    <ProgressBar step={6} total={6}/>

    <div style={{animation:show?"checkPop .5s ease both":"none",marginBottom:24}}>
      <div style={{width:72,height:72,borderRadius:"50%",background:C.cyan+"15",border:`2px solid ${C.cyan}44`,display:"flex",alignItems:"center",justifyContent:"center"}}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke={C.cyan} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
    </div>

    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,marginBottom:8,animation:show?"fadeUp .5s ease .2s both":"none"}}>You're all set!</div>
    <div style={{fontSize:14,color:C.sub,marginBottom:32,lineHeight:1.6,maxWidth:300,animation:show?"fadeUp .5s ease .3s both":"none"}}>Your AI financial co-pilot is ready. Every UPI transaction will be auto-categorized and tracked.</div>

    <div style={{...cardS,width:"100%",maxWidth:340,animation:show?"fadeUp .5s ease .4s both":"none"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
        <div style={{width:44,height:44,borderRadius:"50%",background:C.cyan+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{data.avatar||"👩‍💻"}</div>
        <div style={{textAlign:"left"}}><div style={{fontWeight:700,fontSize:15}}>{data.name}</div><div style={{fontSize:12,color:C.sub}}>{data.city||"India"}</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div style={{background:C.card2,borderRadius:12,padding:"12px 14px"}}><div style={{fontSize:10,color:C.sub,textTransform:"uppercase",letterSpacing:1}}>Income</div><div style={{fontSize:18,fontWeight:700,color:C.cyan,fontFamily:"'Outfit',sans-serif",marginTop:2}}>{fmt(data.income||0)}</div></div>
        <div style={{background:C.card2,borderRadius:12,padding:"12px 14px"}}><div style={{fontSize:10,color:C.sub,textTransform:"uppercase",letterSpacing:1}}>Savings target</div><div style={{fontSize:18,fontWeight:700,color:C.cyan,fontFamily:"'Outfit',sans-serif",marginTop:2}}>{fmt(data.savingsComfort||0)}/mo</div></div>
      </div>
    </div>

    <div style={{width:"100%",maxWidth:340,marginTop:24,animation:show?"fadeUp .5s ease .5s both":"none"}}>
      <button onClick={onDashboard} style={{width:"100%",background:C.gradBtn,color:"#000",border:"none",padding:"15px",borderRadius:14,fontWeight:700,fontSize:16,cursor:"pointer",fontFamily:"inherit"}}>Open Dashboard →</button>
    </div>
    <div style={{fontSize:11,color:C.dim,marginTop:16}}>SaveSmart v1.0 · Hackathon Prototype</div>
  </div>;
}

/* ═══════════════ DASHBOARD ═══════════════ */
function Dashboard({profile}){
  const[txs,setTxs]=useState([]);
  const[tab,setTab]=useState("home");
  const[nid,setNid]=useState(1);
  const[desc,setDesc]=useState("");
  const[amt,setAmt]=useState("");
  const[mode,setMode]=useState("expense");
  const[bulk,setBulk]=useState("");
  const[agentMsgs,setAgentMsgs]=useState([]);
  const[typing,setTyping]=useState(false);
  const[popup,setPopup]=useState(null);
  const ce=useRef(null);

  const B=profile.budgets;
  const totalIn=useMemo(()=>txs.filter(t=>t.a>0).reduce((s,t)=>s+t.a,0),[txs]);
  const totalOut=useMemo(()=>txs.filter(t=>t.a<0).reduce((s,t)=>s+Math.abs(t.a),0),[txs]);
  const rem=totalIn-totalOut;const sav=Math.max(0,rem);
  const bt=useMemo(()=>{const o={};txs.forEach(t=>{const b=bkt(t.c);if(t.a<0)o[b]=(o[b]||0)+Math.abs(t.a);});return o;},[txs]);
  const hasEm=(bt.Emergency||0)>0;
  const gap=Math.max(0,(B.Savings||profile.savingsComfort||5000)-sav);

  const goalETA=useMemo(()=>{
    if(!profile.goalAmount)return null;
    const monthly=sav||profile.savingsComfort||5000;
    const months=monthly>0?Math.ceil(profile.goalAmount/monthly):999;
    const d=new Date();d.setMonth(d.getMonth()+months);
    return{months,eta:months>240?"Never":d.toLocaleDateString("en-IN",{month:"short",year:"numeric"}),pct:Math.min(Math.round((0/profile.goalAmount)*100),100)};
  },[profile,sav]);

  const advice=useMemo(()=>{
    const a=[];const wl=B.Want||Math.round((profile.income-profile.totalFixed)*0.3);const wp=wl>0?Math.round(((bt.Want||0)/wl)*100):0;
    if(wp>100)a.push({t:"danger",m:`Wants over by ${fmt((bt.Want||0)-wl)}. Pause spending.`});
    else if(wp>75)a.push({t:"warn",m:`Wants at ${wp}%. ${fmt(wl-(bt.Want||0))} left.`});
    if(bt.Emergency>0)a.push({t:"danger",m:`Emergency ${fmt(bt.Emergency)}. Goal timeline shifted.`});
    if(gap>0&&txs.length>0)a.push({t:"warn",m:`Savings gap: ${fmt(gap)}/mo.`});
    if(a.length===0)a.push({t:"safe",m:txs.length>0?"All budgets healthy!":"Add your first transaction to get started."});
    return a;
  },[bt,B,gap,txs,profile]);

  useEffect(()=>{ce.current?.scrollIntoView({behavior:"smooth"});},[agentMsgs]);
  useEffect(()=>{setTimeout(()=>{setAgentMsgs([{r:"a",t:`Hi ${profile.name}! I'm your SaveSmart AI. Add expenses or paste a list — I'll categorize everything and watch your ${(profile.goalTypes||[]).join(" & ")||"savings"} goals.`}]);},400);},[]);

  const addTx=useCallback((d,a,isInc)=>{
    const c=isInc?"Income":catg(d);const tx={id:nid,d:new Date().toLocaleDateString("en-IN",{month:"short",day:"numeric"}),c,a:isInc?Math.abs(a):-Math.abs(a),desc:d};
    setTxs(p=>[...p,tx]);setNid(p=>p+1);
    setPopup({desc:d,cat:c,amt:tx.a});setTimeout(()=>setPopup(null),3000);
    setTyping(true);
    setTimeout(()=>{
      const b=bkt(c);let msg=`${c} (${fmt(a)}).`;
      if(b==="Emergency")msg+=` Emergency detected. Goals impacted.`;
      else if(b==="Want"){const wl=B.Want||Math.round((profile.income-(profile.totalFixed||0))*0.3);const upd=[...txs,tx];const ws=upd.filter(t=>bkt(t.c)==="Want"&&t.a<0).reduce((s,t)=>s+Math.abs(t.a),0);const wp=Math.round((ws/wl)*100);msg+=wp>100?` Wants OVER (${wp}%). Stop.`:wp>75?` Wants ${wp}%.`:``;}
      else if(b==="Need")msg+=` Protected.`;
      setAgentMsgs(p=>[...p,{r:"a",t:msg}]);setTyping(false);
    },700);
  },[nid,txs,B,profile]);

  const handleAdd=()=>{const d2=desc.trim();const a2=parseFloat(amt);if(!d2||!a2)return;addTx(d2,a2,mode==="income");setDesc("");setAmt("");};
  const handleBulk=()=>{const lines=bulk.split("\n").filter(l=>l.trim());let n=0;for(const l of lines){const m=l.match(/^(.+?)[,\s]+([\d,\.]+)\s*$/);if(m){addTx(m[1].trim(),parseFloat(m[2].replace(/,/g,"")),false);n++;}}setBulk("");};

  const budgets=[
    {n:"Needs",s:bt.Need||0,l:B.Need||profile.totalFixed||12000,c:C.safe,e:"🔒"},
    {n:"Wants",s:bt.Want||0,l:B.Want||Math.round((profile.income-(profile.totalFixed||0))*0.3),c:C.purple,e:"✨"},
    {n:"Buffer",s:bt.Buffer||0,l:B.Buffer||Math.round((profile.income-(profile.totalFixed||0))*0.1),c:C.warn,e:"☕"},
    {n:"Savings",s:Math.min(sav,B.Savings||profile.savingsComfort||5000),l:B.Savings||profile.savingsComfort||5000,c:"#3B82F6",e:"🎯"},
  ];

  const tabs=[{id:"home",l:"Home"},{id:"txns",l:"History"},{id:"advisor",l:"Advisor"}];

  return <div style={{maxWidth:680,margin:"0 auto",paddingTop:12}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
      <div><div style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:700,background:C.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>SaveSmart</div><div style={{fontSize:11,color:C.dim}}>{profile.name}'s finances</div></div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>{txs.length>0&&<span style={{fontSize:10,color:C.sub,padding:"3px 8px",borderRadius:12,border:`1px solid ${C.border}`}}>{txs.length}</span>}<div style={{width:30,height:30,borderRadius:"50%",background:C.cyan+"15",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>{profile.avatar||"👩‍💻"}</div></div>
    </div>

    {/* Input */}
    <div style={{...cardS,padding:"12px 16px",marginBottom:10}}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${C.cyan}33,${C.purple}33,transparent)`}}/>
      <div style={{display:"flex",gap:4,marginBottom:8}}>
        {[{id:"expense",l:"Expense",c:C.danger},{id:"income",l:"Income",c:C.safe},{id:"bulk",l:"Paste",c:C.purple}].map(m=><button key={m.id} onClick={()=>setMode(m.id)} style={{background:mode===m.id?m.c+"10":"transparent",border:`1px solid ${mode===m.id?m.c+"33":"transparent"}`,borderRadius:8,padding:"4px 12px",fontSize:11,fontWeight:600,color:mode===m.id?m.c:C.dim,cursor:"pointer",fontFamily:"inherit"}}>{m.l}</button>)}
      </div>
      {mode!=="bulk"?<div style={{display:"flex",gap:6}}>
        <input type="text" placeholder={mode==="expense"?"What did you spend on?":"Income source"} value={desc} onChange={e=>setDesc(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleAdd()} style={{...inputS,flex:"1 1 140px",borderRadius:10,padding:"10px 14px",fontSize:14}}/>
        <div style={{position:"relative",flex:"0 0 90px"}}><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:C.dim,fontSize:12}}>₹</span><input type="number" placeholder="Amt" value={amt} onChange={e=>setAmt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleAdd()} style={{...inputS,paddingLeft:22,borderRadius:10,padding:"10px 12px 10px 22px",fontSize:14}}/></div>
        <button onClick={handleAdd} style={{background:mode==="income"?C.safe:C.purple,color:"#000",border:"none",padding:"10px 14px",borderRadius:10,fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>{mode==="income"?"+":"−"}</button>
      </div>:<div><textarea placeholder={"Starbucks 500\nZomato 350\nRent 10000"} value={bulk} onChange={e=>setBulk(e.target.value)} style={{...inputS,minHeight:70,borderRadius:10,resize:"vertical",lineHeight:1.6,fontSize:13}}/><button onClick={handleBulk} style={{width:"100%",background:C.gradBtn,color:"#000",border:"none",padding:"11px",borderRadius:10,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",marginTop:6}}>Process</button></div>}
      {popup&&<div style={{marginTop:6,padding:"7px 12px",borderRadius:8,background:C.purple+"0A",border:`1px solid ${C.purple}15`,display:"flex",justifyContent:"space-between",fontSize:12,animation:"fadeUp .2s ease"}}><span style={{color:C.sub}}>AI → <span style={{color:C.cyan,fontWeight:600}}>{popup.cat}</span></span><span style={{fontWeight:700,color:popup.amt>0?C.safe:C.text}}>{popup.amt>0?"+":"−"}{fmt(popup.amt)}</span></div>}
    </div>

    {/* Agent */}
    {agentMsgs.length>0&&<div style={{...cardS,padding:"10px 14px",marginBottom:10}}>
      <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:5,fontSize:10,fontWeight:600,color:C.sub,textTransform:"uppercase",letterSpacing:1}}><span style={{width:6,height:6,borderRadius:"50%",background:C.safe}}/>Agent{typing&&<span style={{color:C.safe,textTransform:"none",fontWeight:400,animation:"pulse 1s infinite"}}>thinking...</span>}</div>
      <div style={{maxHeight:100,overflowY:"auto"}}>{agentMsgs.slice(-3).map((m,i)=><div key={i} style={{marginBottom:4}}><div style={{display:"inline-block",maxWidth:"92%",padding:"6px 11px",borderRadius:10,borderBottomLeftRadius:3,fontSize:12,lineHeight:1.5,background:"rgba(255,255,255,0.03)",border:`1px solid ${C.border}`,color:C.text}}>{m.t}</div></div>)}<div ref={ce}/></div>
    </div>}

    {/* Tabs */}
    <div style={{display:"flex",gap:3,marginBottom:12,background:"rgba(255,255,255,0.02)",borderRadius:10,padding:3}}>
      {tabs.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{background:tab===t.id?"rgba(255,255,255,0.05)":"transparent",color:tab===t.id?C.text:C.dim,border:"none",padding:"7px 0",borderRadius:8,fontSize:12,fontWeight:500,cursor:"pointer",flex:1,fontFamily:"inherit"}}>{t.l}</button>)}
    </div>

    {tab==="home"&&<div style={{animation:"fadeUp .3s ease both"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8,marginBottom:14}}>
        {[{l:"Income",v:fmt(totalIn),c:totalIn>0?C.safe:C.dim},{l:"Spent",v:fmt(totalOut),c:totalOut>totalIn?C.danger:C.text},{l:"Remaining",v:fmt(Math.max(0,rem)),c:rem<0?C.danger:C.purple},{l:"Savings gap",v:gap>0?fmt(gap):"✓",c:gap>0?C.danger:C.safe}].map((m,i)=><div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 14px",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:0,left:0,right:0,height:2,background:m.c+"33"}}/><div style={{fontSize:10,color:C.sub,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>{m.l}</div><div style={{fontSize:18,fontWeight:700,color:m.c,fontFamily:"'Outfit',sans-serif"}}>{m.v}</div></div>)}
      </div>

      {goalETA&&profile.goalAmount>0&&<><div style={{...labelS,fontSize:10}}>Goal</div><div style={{...cardS,padding:"12px 16px",marginBottom:14}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><div><div style={{fontWeight:600,fontSize:13}}>{(profile.goalTypes||[]).join(", ")||"Savings"}</div><div style={{fontSize:11,color:C.sub}}>Target: {fmt(profile.goalAmount)}</div></div><div style={{fontSize:16,fontWeight:700,color:C.safe,fontFamily:"'Outfit',sans-serif"}}>{goalETA.eta}</div></div><div style={{height:4,borderRadius:2,background:C.faint,overflow:"hidden"}}><div style={{height:"100%",borderRadius:2,width:`${goalETA.pct}%`,background:`linear-gradient(90deg,${C.safe},${C.purple})`,transition:"width .6s",minWidth:2}}/></div></div></>}

      <div style={{...labelS,fontSize:10}}>Budget</div>
      <div style={{...cardS,padding:"12px 16px"}}>
        {budgets.map((b,i)=>{const p=b.l>0?Math.min(Math.round((b.s/b.l)*100),100):0;const over=b.s>b.l&&b.l>0;const bc=over?C.danger:p>75?C.warn:b.c;
          return <div key={i} style={{marginBottom:i<budgets.length-1?10:0}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}}><span>{b.e} {b.n}</span><span style={{color:over?C.danger:C.sub}}>{fmt(b.s)}<span style={{color:C.dim}}> / {fmt(b.l)}</span>{over&&<span style={{color:C.danger,fontWeight:700,marginLeft:3}}>!</span>}</span></div>
            <div style={{height:4,borderRadius:2,background:C.faint,overflow:"hidden"}}><div style={{height:"100%",borderRadius:2,width:`${p}%`,background:bc,transition:"width .5s"}}/></div>
          </div>;
        })}
      </div>
    </div>}

    {tab==="txns"&&<div style={{animation:"fadeUp .3s ease both"}}>
      {txs.length===0?<div style={{textAlign:"center",padding:"40px 0",color:C.dim}}><div style={{fontSize:28,marginBottom:8}}>📝</div><div style={{fontSize:14}}>No transactions yet</div></div>
      :<div style={{...cardS,padding:"4px 16px"}}>{[...txs].reverse().map((tx,i)=>{const b=bkt(tx.c);const isEm=b==="Emergency";const isInc=b==="Income";const dc=isEm?C.danger:isInc?C.safe:b==="Want"?C.purple:b==="Buffer"?C.warn:C.safe;
        return <div key={tx.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<txs.length-1?`1px solid ${C.border}`:"none"}}>
          <div style={{display:"flex",gap:8,alignItems:"center",flex:1,minWidth:0}}><div style={{width:7,height:7,borderRadius:4,background:dc,flexShrink:0}}/><div style={{minWidth:0}}><div style={{fontSize:13,fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{tx.desc}</div><div style={{fontSize:11,color:C.dim}}>{tx.d} · {subC(tx.c)}</div></div></div>
          <span style={{fontWeight:700,fontSize:14,color:isInc?C.safe:isEm?C.danger:C.text,flexShrink:0,marginLeft:8}}>{tx.a>0?"+":"−"}{fmt(tx.a)}</span>
        </div>;
      })}</div>}
    </div>}

    {tab==="advisor"&&<div style={{animation:"fadeUp .3s ease both"}}>
      <div style={{...labelS,fontSize:10}}>Insights</div>
      {advice.map((a,i)=>{const colors={danger:C.danger,warn:C.warn,tip:C.purple,safe:C.safe};const icons={danger:"⚠️",warn:"⚡",tip:"💡",safe:"✅"};const c=colors[a.t]||C.sub;
        return <div key={i} style={{display:"flex",gap:8,padding:"9px 12px",borderRadius:10,background:c+"08",border:`1px solid ${c+"12"}`,marginBottom:6}}><span style={{fontSize:14,flexShrink:0}}>{icons[a.t]}</span><div style={{fontSize:13,color:c,lineHeight:1.5}}>{a.m}</div></div>;
      })}
      {(bt.Want||0)>0&&<><div style={{...labelS,fontSize:10,marginTop:18}}>Wants breakdown</div><div style={{...cardS,padding:"12px 16px"}}>{(()=>{const ws={};txs.forEach(t=>{if(bkt(t.c)==="Want"&&t.a<0){const s=subC(t.c);ws[s]=(ws[s]||0)+Math.abs(t.a);}});const sorted=Object.entries(ws).sort((a,b)=>b[1]-a[1]);const mx=sorted[0]?sorted[0][1]:1;return sorted.map(([n,v],i)=><div key={n} style={{marginBottom:i<sorted.length-1?8:0}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:2}}><span>{n}</span><span style={{color:C.sub}}>{fmt(v)}</span></div><div style={{height:3,borderRadius:2,background:C.faint}}><div style={{height:"100%",borderRadius:2,width:`${Math.round((v/mx)*100)}%`,background:C.purple}}/></div></div>);})()}</div></>}
    </div>}

    <div style={{textAlign:"center",marginTop:20,paddingBottom:16,fontSize:10,color:C.faint}}>SaveSmart v2.0</div>
  </div>;
}

/* ═══════════════ ROOT ═══════════════ */
export default function App(){
  const[screen,setScreen]=useState(()=>{
    try{return localStorage.getItem("ss_screen")||"welcome";}catch{return "welcome";}
  });
  const[data,setData]=useState(()=>{
    try{const s=localStorage.getItem("ss_data");return s?JSON.parse(s):{};}catch{return {};}
  });

  const merge=(d)=>setData(p=>{
    const next={...p,...d};
    try{localStorage.setItem("ss_data",JSON.stringify(next));}catch{}
    return next;
  });

  const goScreen=(s)=>{
    try{localStorage.setItem("ss_screen",s);}catch{}
    setScreen(s);
  };

  return <div style={{fontFamily:"'Outfit','Segoe UI',sans-serif",background:C.bg,minHeight:"100vh",color:C.text}}>
    <style>{css}</style>
    <div style={{maxWidth:480,margin:"0 auto",padding:"0 20px"}}>
      {screen==="welcome"&&<Welcome onNext={d=>{merge(d);goScreen("step1");}}/>}
      {screen==="step1"&&<Step1 data={data} onNext={d=>{merge(d);goScreen("step2");}} onBack={()=>goScreen("welcome")}/>}
      {screen==="step2"&&<Step2 data={data} onNext={d=>{merge(d);goScreen("step3");}} onBack={()=>goScreen("step1")}/>}
      {screen==="step3"&&<Step3 data={data} onNext={d=>{merge(d);goScreen("step4");}} onBack={()=>goScreen("step2")}/>}
      {screen==="step4"&&<Step4 data={data} onNext={d=>{merge(d);goScreen("summary");}} onBack={()=>goScreen("step3")}/>}
      {screen==="summary"&&<Summary data={data} onNext={d=>{merge(d);goScreen("success");}} onBack={()=>goScreen("step4")}/>}
      {screen==="success"&&<Success data={data} onDashboard={()=>goScreen("dashboard")}/>}
      {screen==="dashboard"&&<Dashboard profile={{...data,totalFixed:Object.values(data.expenses||{}).reduce((s,v)=>s+parseFloat(v||0),0),budgets:{Need:Object.values(data.expenses||{}).reduce((s,v)=>s+parseFloat(v||0),0),Want:Math.round(((data.income||25000)-Object.values(data.expenses||{}).reduce((s,v)=>s+parseFloat(v||0),0))*0.35),Buffer:Math.round(((data.income||25000)-Object.values(data.expenses||{}).reduce((s,v)=>s+parseFloat(v||0),0))*0.1),Savings:data.savingsComfort||5000}}}/>}
    </div>
  </div>;
}
