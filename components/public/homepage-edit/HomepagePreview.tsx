"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteHeader from "../../layout/SiteHeader";
import SiteFooter from "../../layout/SiteFooter";
import { originalSections, visibleCopy, type HomepageDraft, type CopySection } from "../../../lib/homepage-edit/content";
import home from "../home/HomePage.module.css";
import styles from "./HomepagePreview.module.css";

const endpoint = "/api/homepage-edit";
const fieldLabels: Record<string, string> = { eyebrow: "Section label", title: "Heading", subtitle: "Subheading", body: "Description", button: "Button text", items: "List items (one per line)", stat1: "First figure", stat1label: "First figure label", stat2: "Second figure", stat2label: "Second figure label", note: "Disclosure", step1: "Step one title", copy1: "Step one copy", step2: "Step two title", copy2: "Step two copy", step3: "Step three title", copy3: "Step three copy" };
function Eyebrow({ text }: { text: string }) { return <div className={home.eyebrow}>{text}</div>; }
function Items({ section }: { section: CopySection }) { return <ul className={styles.items}>{section.items.split("\n").filter(Boolean).map((item, i) => <li key={i}>{item}</li>)}</ul>; }

export default function HomepagePreview() {
  const [copy, setCopy] = useState<HomepageDraft | null>(null);
  const [saved, setSaved] = useState("");
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const dirty = !!copy && JSON.stringify(copy) !== saved;

  async function load() {
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const result = await response.json();
      setError("");
      if (response.status === 401) { setUnlocked(false); return; }
      setUnlocked(true);
      if (!response.ok) throw new Error(result.error);
      setCopy(result); setSaved(JSON.stringify(result));
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load the preview."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void Promise.resolve().then(load); }, []);
  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);

  async function unlock(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setCode(""); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to unlock."); }
    finally { setBusy(false); }
  }
  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(endpoint, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(copy) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setSaved(JSON.stringify(copy)); setNotice("Saved. Everyone with the access code will see this draft when they open the preview.");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save."); }
    finally { setBusy(false); }
  }
  async function lock() {
    if (dirty && !window.confirm("Discard your unsaved changes and lock the preview?")) return;
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setCopy(null); setUnlocked(false); setSaved(""); setNotice(""); setError("");
    } catch { setError("Could not lock the preview. Please try again."); }
  }

  if (!copy) return <main className={`portal-page ${styles.gate}`}><div className={styles.gateCard}><Image src="/images/home/peaceworks-circle.svg" alt="PeaceWorks" width={72} height={72} /><Eyebrow text="Private homepage preview" /><h1>A new chapter for PeaceWorks.</h1><p>Enter your access code to review the proposed homepage and collaborate on the copy.</p>{loading ? <p role="status">Opening preview…</p> : unlocked ? <button className={`${home.button} ${home.buttonDark}`} onClick={() => void load()}>Retry loading draft</button> : <form onSubmit={unlock}><label htmlFor="access-code">Access code</label><input id="access-code" type="password" inputMode="numeric" autoComplete="off" required value={code} onChange={e => setCode(e.target.value)} /><button className={`${home.button} ${home.buttonDark}`} disabled={busy}>{busy ? "Opening…" : "Open homepage preview"}</button></form>}{error && <p role="alert" className={styles.error}>{error}</p>}<Link href="/">Back to PeaceWorks</Link></div></main>;

  const [hero, problem, solution, impact, quote, steps, invitation] = visibleCopy(copy);
  const assessment = "/about#contact-form";
  return <main className="portal-page">
    <div className={styles.toolbar}><span><strong>Homepage preview</strong> · {dirty ? "Unsaved changes" : "Shared draft"}</span><div><button onClick={() => dialog.current?.showModal()}>Edit page copy</button><button onClick={() => void lock()}>Lock preview</button></div></div>
    <SiteHeader />
    <div className={home.homePage}>
      <section className={home.hero}><div className={`${home.container} ${home.heroGrid}`}><div className={home.heroCopy}><Eyebrow text={hero.eyebrow} /><h1 className={styles.heroTitle}>{hero.title}</h1><strong>{hero.subtitle}</strong><p>{hero.body}</p><div className={home.buttonRow}><Link className={`${home.button} ${home.buttonDark}`} href={assessment}>{hero.button}</Link></div></div><div className={home.heroVisual} aria-hidden="true"><div className={home.heroGlow} /><div className={home.orbits}><div className={`${home.orbit} ${home.orbitOuter}`} /><div className={`${home.orbit} ${home.orbitMiddle}`} /><div className={`${home.orbit} ${home.orbitInner}`} /><div className={home.logoWrap}><Image src="/images/home/peaceworks-circle.svg" alt="" width={420} height={420} priority /></div></div></div></div></section>
      <section className={home.section}><div className={home.container}><header className={home.splitIntro}><div><Eyebrow text={problem.eyebrow} /><h2>{problem.title}</h2></div><p>{problem.body}</p></header><Items section={problem} /></div></section>
      <section className={home.section}><div className={`${home.container} ${home.ideaPanel}`}><Eyebrow text={solution.eyebrow} /><h2>{solution.title}</h2><p className={home.ideaCopy}>{solution.body}</p><Items section={solution} /></div></section>
      <section className={home.section}><div className={home.container}><header className={home.sectionIntro}><Eyebrow text={impact.eyebrow} /><h2>{impact.title}</h2><p>{impact.body}</p></header><div className={styles.stats}><article><strong>{impact.stat1}</strong><h3>{impact.stat1label}</h3></article><article><strong>{impact.stat2}</strong><h3>{impact.stat2label}</h3></article></div><p className={styles.disclosure}>{impact.note}</p><Link href="/roi-calculator" className={`${home.button} ${home.buttonLight}`}>{impact.button}</Link><figure className={styles.quote}><Eyebrow text={quote.eyebrow} /><blockquote>{quote.title}</blockquote><figcaption>{quote.body}</figcaption><p className={styles.disclosure}>{quote.note}</p></figure></div></section>
      <section className={home.section}><div className={home.container}><header className={home.sectionIntro}><Eyebrow text={steps.eyebrow} /><h2>{steps.title}</h2><p>{steps.body}</p></header><div className={home.entryGrid}>{[1, 2, 3].map((n) => <Link className={home.entryCard} key={n} href={[assessment, "/join", "/how-it-works"][n - 1]}><span className={home.entryNumber}>0{n}</span><h2>{steps[`step${n}`]}</h2><p>{steps[`copy${n}`]}</p><strong>Explore this step →</strong></Link>)}</div></div></section>
      <section className={home.finalSection}><div className={`${home.container} ${home.finalPanel}`}><Eyebrow text={invitation.eyebrow} /><h2>{invitation.title}</h2><h3 className={styles.closingSubtitle}>{invitation.subtitle}</h3><p>{invitation.body}</p><div className={home.buttonRow}><Link href={assessment} className={`${home.button} ${home.buttonLight}`}>{invitation.button}</Link></div></div></section>
    </div><SiteFooter />
    <dialog ref={dialog} className={styles.editor}><div className={styles.editorHeader}><div><Eyebrow text="Homepage copy studio" /><h2>Edit the draft</h2></div><button aria-label="Close copy editor" onClick={() => dialog.current?.close()}>✕</button></div><p>Changes preview immediately. Save to share with other reviewers. Saving replaces the shared draft; coordinate edits with your team.</p><div className={styles.editorFields}>{copy.copy.map((section, index) => <details key={section.id} open={index === 0}><summary>{section.label}</summary><fieldset className={styles.versionSwitch} disabled={busy}><legend>Copy version</legend>{(["default", "edited"] as const).map(mode => <label key={mode}><input type="radio" name={`${section.id}-version`} checked={copy.modes[section.id] === mode} onChange={() => { setCopy(current => ({ ...current!, modes: { ...current!.modes, [section.id]: mode } })); setNotice(""); }} />{mode === "default" ? "Default · original" : "Edited"}</label>)}</fieldset><p className={styles.versionHint}>{copy.modes[section.id] === "default" ? "Original wording from Brooke’s PDF. Switch to Edited to change your copy. Original spelling is preserved." : "Your revised wording. Switching to Default keeps these edits for later."}</p>{Object.entries(copy.modes[section.id] === "default" ? originalSections[index] : section).filter(([key]) => !["id", "label"].includes(key)).map(([key, value]) => <label key={key} htmlFor={`${section.id}-${key}`}>{fieldLabels[key] || key}<textarea id={`${section.id}-${key}`} rows={key === "body" || key === "items" ? 5 : 2} maxLength={6000} value={value} readOnly={copy.modes[section.id] === "default"} disabled={busy} onChange={event => { setCopy(current => ({ ...current!, copy: current!.copy.map((row, i) => i === index ? { ...row, [key]: event.target.value } : row) })); setNotice(""); }} /></label>)}</details>)}<section className={styles.generalEdits}><h3>General edits</h3><p>Share thoughts on design, layout, imagery, colors, or anything else. These notes stay in the editor and are saved with the shared draft.</p><label htmlFor="general-edits">Design thoughts and feedback<textarea id="general-edits" rows={7} maxLength={12000} value={copy.generalEdits} disabled={busy} placeholder="What would you like to change about the look or feel of this page?" onChange={event => { setCopy(current => ({ ...current!, generalEdits: event.target.value })); setNotice(""); }} /></label></section></div><div className={styles.editorActions}><p role="status">{notice || (dirty ? "You have unsaved changes." : "No unsaved changes.")}</p>{error && <p role="alert" className={styles.error}>{error}</p>}<button className={`${home.button} ${home.buttonDark}`} onClick={() => void save()} disabled={!dirty || busy}>{busy ? "Saving…" : "Save shared draft"}</button><button disabled={!dirty || busy} onClick={() => { if (window.confirm("Discard unsaved changes?")) { setCopy(JSON.parse(saved)); setError(""); setNotice(""); } }}>Discard changes</button></div></dialog>
  </main>;
}
