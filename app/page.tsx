"use client";

import { useEffect, useMemo, useState } from "react";

type FormData = {
  district: string; municipality: string; ward: string;
  creditorGrandfather: string; creditorFather: string; creditorAge: string; creditorName: string; creditorId: string; creditorIssued: string;
  debtorGrandfather: string; debtorFather: string; debtorAge: string; debtorName: string; debtorId: string; debtorIssued: string;
  purpose: string; paymentMode: string; cheque: string; amount: string; amountWords: string; interest: string;
  duration: string; dueYear: string; dueMonth: string; dueDay: string;
  witness1District: string; witness1Local: string; witness1Ward: string; witness1Age: string; witness1Name: string;
  witness2District: string; witness2Local: string; witness2Ward: string; witness2Age: string; witness2Name: string;
  signerName: string; deedWriter: string; deedWriterAddress: string; deedWriterSignature: string;
  deedYear: string; deedMonth: string; deedDay: string; deedWeekday: string;
};


const STORAGE_KEY = "kapali-tamsuk-draft-v2";
const nepaliDigits = "०१२३४५६७८९";
const toNepaliDigits = (value: string) => value.replace(/\d/g, d => nepaliDigits[Number(d)]);

function numberToNepaliWords(input: string): string {
  const n = Math.floor(Number(input));
  if (!input || !Number.isFinite(n) || n < 0 || n > 999999999) return "";
  if (n === 0) return "शून्य रुपैयाँ";
  const ones = ["", "एक", "दुई", "तीन", "चार", "पाँच", "छ", "सात", "आठ", "नौ", "दश", "एघार", "बाह्र", "तेह्र", "चौध", "पन्ध्र", "सोह्र", "सत्र", "अठार", "उन्नाइस"];
  const tens = ["", "", "बीस", "तीस", "चालीस", "पचास", "साठी", "सत्तरी", "असी", "नब्बे"];
  const underHundred = (x: number) => x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? " " + ones[x % 10] : ""}`;
  const chunk = (x: number) => {
    const parts: string[] = [];
    if (x >= 100) { parts.push(ones[Math.floor(x / 100)] + " सय"); x %= 100; }
    if (x) parts.push(underHundred(x));
    return parts.join(" ");
  };
  let x = n;
  const groups: [number, string][] = [[10000000, "करोड"], [100000, "लाख"], [1000, "हजार"], [1, ""]];
  const words: string[] = [];
  for (const [size, label] of groups) {
    const q = Math.floor(x / size);
    if (q) { words.push(chunk(q) + (label ? " " + label : "")); x %= size; }
  }
  return words.join(" ") + " रुपैयाँ";
}

const initial: FormData = {
  district:"", municipality:"", ward:"",
  creditorGrandfather:"", creditorFather:"", creditorAge:"", creditorName:"", creditorId:"", creditorIssued:"",
  debtorGrandfather:"", debtorFather:"", debtorAge:"", debtorName:"", debtorId:"", debtorIssued:"",
  purpose:"", paymentMode:"नगद", cheque:"", amount:"", amountWords:"", interest:"",
  duration:"", dueYear:"", dueMonth:"", dueDay:"",
  witness1District:"", witness1Local:"", witness1Ward:"", witness1Age:"", witness1Name:"",
  witness2District:"", witness2Local:"", witness2Ward:"", witness2Age:"", witness2Name:"",
  signerName:"", deedWriter:"", deedWriterAddress:"", deedWriterSignature:"",
  deedYear:"", deedMonth:"", deedDay:"", deedWeekday:""
};

function Field({ label, value, onChange, placeholder="", type="text" }: {label:string; value:string; onChange:(v:string)=>void; placeholder?:string; type?:string}) {
  return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;
}
function Section({title, children}: {title:string; children:React.ReactNode}) {
  return <section className="section"><h2>{title}</h2><div className="fields">{children}</div></section>;
}

export default function Home() {
  const [data, setData] = useState<FormData>(initial);
  const [tab, setTab] = useState<"form"|"preview">("form");
  const [saved, setSaved] = useState(false);
  const [fontSize, setFontSize] = useState("12");
  const [pageMargin, setPageMargin] = useState("18");
  const [amountWordsEdited, setAmountWordsEdited] = useState(false);
  const [documentRef] = useState(() => "KT-" + Math.random().toString(36).slice(2, 8).toUpperCase());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.data) setData({ ...initial, ...parsed.data });
        if (parsed?.fontSize) setFontSize(parsed.fontSize);
        if (parsed?.pageMargin) setPageMargin(parsed.pageMargin);
        setSaved(true);
      }
    } catch { /* ignore invalid local draft */ }
  }, []);

  useEffect(() => {
    if (!amountWordsEdited && data.amount) {
      const words = numberToNepaliWords(data.amount);
      setData(d => d.amountWords === words ? d : ({ ...d, amountWords: words }));
    }
  }, [data.amount, amountWordsEdited]);

  const saveDraft = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, fontSize, pageMargin }));
    setSaved(true);
  };
  const deleteDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
  };
  const update = (key:keyof FormData) => (value:string) => setData(d=>({...d,[key]:value}));
  const set = (key:keyof FormData, label:string, type="text") => <Field key={key} label={label} value={data[key]} onChange={update(key)} type={type}/>;
  const preview = useMemo(() => data, [data]);
  const clear = () => { if (confirm("सबै विवरण मेटाउने हो?")) { setData(initial); setAmountWordsEdited(false); deleteDraft(); } };

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brandIcon">क</div><div><strong>तमसुकपत्र</strong><small>नेपाली कानुनी कागजात फारम</small></div></div>
      <div className="topActions"><button className="ghost" onClick={clear}>फारम खाली गर्नुहोस्</button><button className="ghost" onClick={saveDraft}>ड्राफ्ट सुरक्षित</button><button className="primary" onClick={()=>window.print()}>प्रिन्ट / PDF</button></div>
    </header>
    <div className="intro"><div><span className="eyebrow">NEPAL · DOCUMENT BUILDER</span><h1>कपाली तमसुक तयार गर्नुहोस्</h1><p>विवरण भर्नुहोस्, कागजात जाँच गर्नुहोस् र A4 आकारमा प्रिन्ट गर्नुहोस्।</p></div><div className="secure">● जानकारी यही ब्राउजरमा मात्र</div></div>
    <div className="tabs"><button className={tab==="form"?"active":""} onClick={()=>setTab("form")}>१. विवरण भर्नुहोस्</button><button className={tab==="preview"?"active":""} onClick={()=>setTab("preview")}>२. तमसुक पूर्वावलोकन</button></div>

    <div className="workspace">
      <div className={tab==="form"?"formPanel":"formPanel hiddenOnMobile"}>
        <div className="panelHeading"><div><h2>आवश्यक विवरण</h2><p>सबै खाली ठाउँमा सम्बन्धित विवरण लेख्नुहोस्।</p></div><span className="step">FORM 01</span></div>
        <Section title="१. धनी (साहु) को विवरण">
          {set("district","जिल्ला")}{set("municipality","नगरपालिका / गाउँपालिका")}{set("ward","वडा नं.")}{set("creditorGrandfather","नाति")}{set("creditorFather","छोरा")}{set("creditorAge","उमेर (वर्ष)","number")}{set("creditorName","पूरा नाम")}{set("creditorId","नागरिकता नं.")}{set("creditorIssued","जारी जिल्ला")}
        </Section>
        <Section title="२. ऋणी (असामी) को विवरण">
          {set("debtorGrandfather","नाति")}{set("debtorFather","छोरा")}{set("debtorAge","उमेर (वर्ष)","number")}{set("debtorName","पूरा नाम")}{set("debtorId","नागरिकता नं.")}{set("debtorIssued","जारी जिल्ला")}
        </Section>
        <Section title="३. कर्जा तथा भुक्तानी विवरण">
          {set("purpose","कारोबारको प्रयोजन") }
          <label className="field"><span>रकम बुझ्ने माध्यम</span><select value={data.paymentMode} onChange={e=>update("paymentMode")(e.target.value)}><option>नगद</option><option>बैंक चेक</option><option>बैंक ट्रान्सफर</option></select></label>
          {data.paymentMode==="बैंक चेक" && set("cheque","चेक नं.")}{set("amount","रकम (रु.)","number")}
          <label className="field"><span>रकम अक्षरेपी (स्वतः रूपान्तरण, आवश्यक परे सच्याउनुहोस्)</span><input value={data.amountWords} onChange={e=>{setAmountWordsEdited(true); update("amountWords")(e.target.value);}} placeholder="अक्षरेपी रकम"/><button type="button" className="textButton" onClick={()=>{setAmountWordsEdited(false); update("amountWords")(numberToNepaliWords(data.amount));}}>स्वतः रकम अक्षरेपी भर्नुहोस्</button></label>{set("interest","वार्षिक ब्याज दर (%)","number")}{set("duration","भुक्तानी अवधि (जस्तै: १ वर्ष ६ महिना)")}{set("dueYear","भुक्तानी म्यादको साल (वि.सं.)")}
          <label className="field"><span>महिना (वि.सं.)</span><select value={data.dueMonth} onChange={e=>update("dueMonth")(e.target.value)}><option value="">महिना छान्नुहोस्</option>{["बैशाख","जेठ","असार","श्रावण","भाद्र","आश्विन","कार्तिक","मंसिर","पुष","माघ","फाल्गुन","चैत्र"].map(m=><option key={m}>{m}</option>)}</select></label>
          {set("dueDay","गते")}
        </Section>
        <Section title="४. साक्षीहरूको विवरण">
          <div className="subhead">पहिलो साक्षी</div>{set("witness1District","जिल्ला")}{set("witness1Local","नगरपालिका / गाउँपालिका")}{set("witness1Ward","वडा नं.")}{set("witness1Age","उमेर")}{set("witness1Name","नाम")}
          <div className="subhead">दोस्रो साक्षी</div>{set("witness2District","जिल्ला")}{set("witness2Local","नगरपालिका / गाउँपालिका")}{set("witness2Ward","वडा नं.")}{set("witness2Age","उमेर")}{set("witness2Name","नाम")}
        </Section>
        <Section title="५. हस्ताक्षर तथा लेखनदास">
          {set("signerName","ऋणीको नाम")}{set("deedWriter","लेखनदासको नाम")}{set("deedWriterAddress","लेखनदासको ठेगाना")}{set("deedWriterSignature","लेखनदासको हस्ताक्षर विवरण")}
        </Section>
        <Section title="६. तमसुक लेखिएको मिति">
          {set("deedYear","साल (वि.सं.)")}
          <label className="field"><span>महिना (वि.सं.)</span><select value={data.deedMonth} onChange={e=>update("deedMonth")(e.target.value)}><option value="">महिना छान्नुहोस्</option>{["बैशाख","जेठ","असार","श्रावण","भाद्र","आश्विन","कार्तिक","मंसिर","पुष","माघ","फाल्गुन","चैत्र"].map(m=><option key={m}>{m}</option>)}</select></label>
          {set("deedDay","गते")}<label className="field"><span>बार</span><select value={data.deedWeekday} onChange={e=>update("deedWeekday")(e.target.value)}><option value="">बार छान्नुहोस्</option>{["आइतबार","सोमबार","मंगलबार","बुधबार","बिहीबार","शुक्रबार","शनिबार"].map(d=><option key={d}>{d}</option>)}</select></label>
        </Section>
        <Section title="७. प्रिन्ट सेटिङ"><label className="field"><span>अक्षरको आकार (pt)</span><select value={fontSize} onChange={e=>setFontSize(e.target.value)}><option value="11">११ pt</option><option value="12">१२ pt</option><option value="13">१३ pt</option><option value="14">१४ pt</option></select></label><label className="field"><span>पृष्ठको मार्जिन (mm)</span><select value={pageMargin} onChange={e=>setPageMargin(e.target.value)}><option value="12">१२ mm</option><option value="15">१५ mm</option><option value="18">१८ mm</option><option value="20">२० mm</option></select></label></Section>
        <div className="formBottom"><span>{saved ? "ड्राफ्ट ब्राउजरमा सुरक्षित छ।" : "विवरण भरेपछि ड्राफ्ट सुरक्षित गर्नुहोस्।"}</span><div className="bottomActions"><button className="ghost" onClick={saveDraft}>ड्राफ्ट सुरक्षित</button><button className="primary" onClick={()=>setTab("preview")}>पूर्वावलोकन हेर्नुहोस् →</button></div></div>
      </div>

      <div className={tab==="preview"?"previewPanel":"previewPanel"}>
        <div className="previewToolbar"><div><strong>कागजात पूर्वावलोकन</strong><small>A4 · Print-ready layout · Ref: {documentRef}</small></div><button className="primary" onClick={()=>window.print()}>प्रिन्ट गर्नुहोस्</button></div>
        <article className="paper" id="print-document" style={{fontSize: `${fontSize}pt`, ["--print-margin" as any]: `${pageMargin}mm`}}>
          <h1>कपाली तमसुक</h1>
          <p>लिखितम् <u>{preview.district || "…………"}</u> जिल्ला, <u>{preview.municipality || "…………"}</u> नगरपालिका/गाउँपालिका वडा नं. <u>{preview.ward || "……"}</u> बस्ने <u>{preview.creditorGrandfather || "…………"}</u> को नाति, <u>{preview.creditorFather || "…………"}</u> को छोरा वर्ष <u>{preview.creditorAge || "……"}</u> को <u>{preview.creditorName || "…………"}</u> (ना.प्र.नं. <u>{preview.creditorId || "…………"}</u>, जारी जिल्ला <u>{preview.creditorIssued || "………"}</u>) धनी (साहु) आगे ऐ.ऐ. बस्ने <u>{preview.debtorGrandfather || "…………"}</u> को नाति, <u>{preview.debtorFather || "…………"}</u> को छोरा वर्ष <u>{preview.debtorAge || "……"}</u> को <u>{preview.debtorName || "…………"}</u> (ना.प्र.नं. <u>{preview.debtorId || "…………"}</u>, जारी जिल्ला <u>{preview.debtorIssued || "………"}</u>) ऋणी (असामी) का नाममा लेखिदिएको कपाली तमसुक कागज पत्रम् ।</p>
          <p>आगे मलाई <u>{preview.purpose || "……………………"}</u> (कारोबारको प्रयोजन) को लागि रकम आवश्यक परेको हुँदा आजका मितिमा तपसिलका साक्षीहरूको रोहबरमा तपाई धनीबाट {preview.paymentMode || "नगद"} {preview.paymentMode==="बैंक चेक" ? <>चेक नं. <u>{preview.cheque || "…………"}</u> मार्फत </> : "मार्फत "}रु. <u>{preview.amount || "…………"}</u> (अक्षरेपी <u>{preview.amountWords || "………………………"}</u> मात्र) सयकडा वार्षिक <u>{preview.interest || "……"}</u> प्रतिशत ब्याज बुझाउने शर्तमा कर्जा लिएको ठिक साँचो हो । उक्त सावाँ तथा सोको नियमानुसार लाग्ने ब्याज आजका मितिले <u>{preview.duration || "……"}</u> भित्र अर्थात् वि.सं. <u>{preview.dueYear || "……"}</u> साल <u>{preview.dueMonth || "……"}</u> महिना <u>{preview.dueDay || "……"}</u> गते भित्र चुक्ता बुझाउनेछु । सो म्याद भित्र नबुझाएमा प्रचलित नेपाल कानुन बमोजिम मेरो घरघराना तथा जायजेथाबाट असुल उपर गरी लिनुभएमा मेरो पूर्ण मञ्जुरी छ भनी मेरो राजीखुशीले यो कपाली तमसुक लेखी सहीछाप गरी तपाई धनीलाई दिएँ ।</p>
          <h3>तपसिल (साक्षीहरू):</h3>
          <p>१. <u>{preview.witness1District || "…………"}</u> जिल्ला, <u>{preview.witness1Local || "…………"}</u> न.पा./गा.पा. वडा नं. <u>{preview.witness1Ward || "……"}</u> बस्ने वर्ष <u>{preview.witness1Age || "……"}</u> को <u>{preview.witness1Name || "………………"}</u> (हस्ताक्षर) ........................</p>
          <p>२. <u>{preview.witness2District || "…………"}</u> जिल्ला, <u>{preview.witness2Local || "…………"}</u> न.पा./गा.पा. वडा नं. <u>{preview.witness2Ward || "……"}</u> बस्ने वर्ष <u>{preview.witness2Age || "……"}</u> को <u>{preview.witness2Name || "………………"}</u> (हस्ताक्षर) ........................</p>
          <h3>ऋणी (असामी) को सहीछाप:</h3>
          <p>नाम: <u>{preview.signerName || preview.debtorName || "………………"}</u></p>
          <p>हस्ताक्षर: ............................ &nbsp; दायाँ औँठा: [ &nbsp; ] &nbsp; बायाँ औँठा: [ &nbsp; ]</p>
          <h3>लेखनदासको विवरण:</h3>
          <p>नाम र ठेगाना: <u>{preview.deedWriter || "………………"}</u>, <u>{preview.deedWriterAddress || "………………"}</u> &nbsp; हस्ताक्षर: <u>{preview.deedWriterSignature || "………………"}</u></p>
          <p className="ending">इति संवत् <u>{preview.deedYear || "२०……"}</u> साल <u>{preview.deedMonth || "……"}</u> महिना <u>{preview.deedDay || "……"}</u> गते रोज <u>{preview.deedWeekday || "……"}</u> शुभम् ।</p>
        </article>
        <p className="printHint">प्रिन्ट गर्दा A4 कागज र “Save as PDF” विकल्प प्रयोग गर्न सक्नुहुन्छ।</p>
      </div>
    </div>
    <div className="notice"><strong>महत्त्वपूर्ण:</strong> यो उपकरणले कागजातको ढाँचा तयार गर्छ; कानुनी वैधता, स्टाम्प/राजस्व, साक्षी वा अन्य औपचारिकता प्रमाणित गर्दैन। हस्ताक्षर गर्नुअघि नेपालका योग्य कानुनी पेशेवरबाट जाँच गराउनुहोस्। ड्राफ्ट यस उपकरण प्रयोग भएको ब्राउजरमा मात्र सुरक्षित हुन्छ।</div>
    <footer>तमसुकपत्र <span>·</span> निजी विवरण यस डेमोमा सर्भरमा पठाइँदैन।</footer>
    <div className="mobilePrint"><button className="primary" onClick={()=>window.print()}>प्रिन्ट / PDF</button></div>
  </main>;
}
