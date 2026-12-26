import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Asterisk, Check, Clipboard, Compass, Lightbulb, CalendarDays, UserRound, ClipboardCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { isFirebaseConfigured, submitContactMessage } from '../services/firebase';
import { briefMessage, briefSummary, emptyBrief, plannerBudgetStates, plannerServices, plannerStages, plannerSteps, plannerTimelines, validateBriefStep, type ProjectBrief } from '../data/planner';
import { PageFrame } from './StudioWork';
import './studio-planner.css';

const icons = [Compass, Lightbulb, CalendarDays, UserRound, ClipboardCheck];
const hints = [
  'Every project starts somewhere. Choose what feels closest, even if you are still finding your direction.',
  'The most useful briefs start with the people and the problem. A few sentences are enough.',
  'A little context about timing and budget helps us work out a realistic approach together.',
  'This information is used to respond to your enquiry. Share only what you are comfortable sharing.',
  'Take a moment to check your brief. You can revisit any earlier step before sending.',
];

export function StudioPlanner() {
  const {content} = useContent();
  const [params] = useSearchParams();
  const [brief, setBrief] = useState(() => emptyBrief(params.get('service')));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle'|'sending'|'success'>('idle');
  const [copied, setCopied] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const sending = useRef(false);
  const isPreview = /--[^.]+\.netlify\.app$/.test(window.location.hostname) || ['localhost','127.0.0.1'].includes(window.location.hostname);
  const StepIcon = icons[step];
  const set = <K extends keyof ProjectBrief>(key:K, value:ProjectBrief[K]) => {
    setBrief(previous => ({...previous, [key]: value}));
    setError('');
    setCopied(false);
  };
  const go = (next:number) => {
    setStep(next);
    setError('');
    setCopied(false);
    requestAnimationFrame(() => heading.current?.focus({preventScroll:false}));
  };
  const reset = () => {
    setBrief(emptyBrief()); setStatus('idle'); setHoneypot(''); go(0);
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const problem = validateBriefStep(brief, step);
    if (problem) {setError(problem); return;}
    if (step < plannerSteps.length - 1) { go(step+1); return; }
    const invalid = [0,1,2,3].find(index => validateBriefStep(brief,index));
    if (invalid !== undefined) {go(invalid); setError(validateBriefStep(brief,invalid)); return;}
    if (honeypot) {setError('Your enquiry could not be sent. Please try again or contact me by email.');return;}
    if (isPreview) {setStatus('success'); requestAnimationFrame(()=>heading.current?.focus()); return;}
    sending.current = true;
    setStatus('sending');
    setError('');
    try {
      if (!isFirebaseConfigured()) throw new Error('Contact service unavailable');
      await submitContactMessage({name:brief.name.trim(), email:brief.email.trim(), message:briefMessage(brief)});
      setStatus('success');
      requestAnimationFrame(()=>heading.current?.focus());
    } catch {
      setStatus('idle'); setError('Your brief could not be sent. Your answers are still here. Try again or email me directly.');
    } finally {sending.current=false;}
  }
  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefSummary(brief).map(({label,value})=>label+': '+value).join('\n\n'));
      setCopied(true);
    } catch {setError('Copy is unavailable in this browser. You can select and copy the review text instead.');}
  }
  return <PageFrame title="Plan a project" description="Shape your idea into a project brief with Joseph Fatoye. Explore your goals, scope, timeline and budget." path="/plan">
    <section className="wrap planner-intro">
      <Link to="/joseph#say-hello" className="textlink work-back"><ArrowLeft size={17} aria-hidden="true"/> Quick enquiry</Link>
      <div className="planner-intro-grid">
        <div><p className="eyebrow">START SOMETHING / PROJECT PLANNER</p><h1>Good things<br/>start with <em>an idea.</em></h1></div>
        <div><Asterisk size={42} strokeWidth={1.4} aria-hidden="true"/><p>Let’s get a little clearer on what you have in mind. Tell me about the idea, what matters to you and where you'd like to go.</p><span className="eyebrow">01—05 / ABOUT 3–5 MINUTES</span></div>
      </div>
    </section>
    <section className="wrap planner-layout" aria-label="Guided project brief" data-contact-end>
      <aside className="planner-sidebar">
        <p className="eyebrow">THE ROUTE</p>
        <ol>{plannerSteps.map((title,index)=><li key={title} className={index===step?'is-current':index<step?'is-complete':''} aria-current={index===step?'step':undefined}><span>{index<step?<Check size={15} aria-hidden="true"/>:String(index+1).padStart(2,'0')}</span><button type="button" disabled={index>=step || status!=='idle'} onClick={()=>go(index)}>{title}</button></li>)}</ol>
        <p className="planner-quiet">No commitment. No need to have all the answers.</p>
        <Link to="/joseph#say-hello" className="textlink">Prefer a quick message? <ArrowUpRight size={17} aria-hidden="true"/></Link>
      </aside>
      <div className="planner-panel">
        <div className="planner-progress" role="progressbar" aria-label="Project brief progress" aria-valuemin={0} aria-valuemax={5} aria-valuenow={status==='success'?5:step+1}><span style={{width:((status==='success'?5:step+1)/5*100)+'%'}}/></div>
        {status==='success'?<div className="planner-confirmation">
          <span className="planner-icon"><Check size={35} aria-hidden="true"/></span>
          <p className="eyebrow">BRIEF COMPLETE / 05</p>
          <h2 ref={heading} tabIndex={-1}>{isPreview?'Your brief is ready.':'Good things ahead.'}</h2>
          <p role="status">{isPreview?'Test complete. No enquiry was sent or saved.':'Your project brief has been sent. I’ll read through it and be in touch using the email you provided.'}</p>
          <button type="button" className="pill" onClick={reset}>Start another brief <ArrowRight size={18} aria-hidden="true"/></button>
          <Link to="/work" className="textlink">Explore my work <ArrowUpRight size={18} aria-hidden="true"/></Link>
        </div>:<form onSubmit={submit}>
          <div className="planner-step-header"><span className="planner-icon"><StepIcon size={29} strokeWidth={1.5} aria-hidden="true"/></span><div><p className="eyebrow">STEP {String(step+1).padStart(2,'0')} / 05</p><h2 ref={heading} tabIndex={-1}>{['What are we making?', 'What’s the big idea?', 'Let’s talk practicalities.', 'Who’s behind the idea?', 'Your project, at a glance.'][step]}</h2><p>{hints[step]}</p></div></div>
          <div className="planner-fields" key={step}>
          {step===0&&<>
            <fieldset><legend>What would you like to explore? <small>Select all that apply.</small></legend><div className="planner-choices">{plannerServices.map(({title,description})=><label className="planner-choice" key={title}><input type="checkbox" checked={brief.services.includes(title)} onChange={()=>set('services',brief.services.includes(title)?brief.services.filter(service=>service!==title):[...brief.services,title])}/><span><strong>{title}</strong><small>{description}</small></span><span className="planner-check"><Check size={15} aria-hidden="true"/></span></label>)}</div></fieldset>
            <label>Where are you starting from?<select required value={brief.stage} onChange={event=>set('stage',event.target.value)}><option value="">Choose your project stage</option>{plannerStages.map(stage=><option key={stage}>{stage}</option>)}</select></label>
          </>}
          {step===1&&<>
            <label>What would you love to achieve?<textarea required maxLength={2400} rows={5} value={brief.goal} onChange={event=>set('goal',event.target.value)} placeholder="Tell me about the idea, problem or opportunity."/></label>
            <label>Who are you doing this for? <small>(optional)</small><textarea maxLength={600} rows={3} value={brief.audience} onChange={event=>set('audience',event.target.value)} placeholder="Your audience, customers or users."/></label>
            <label>Links, references or inspiration <small>(optional)</small><textarea maxLength={700} rows={2} value={brief.reference} onChange={event=>set('reference',event.target.value)} placeholder="A website, brand or idea you admire."/></label>
          </>}
          {step===2&&<>
            <label>When would you ideally like to launch?<select required value={brief.timeline} onChange={event=>set('timeline',event.target.value)}><option value="">Choose a timeline</option>{plannerTimelines.map(timeline=><option key={timeline}>{timeline}</option>)}</select></label>
            <fieldset><legend>Have you thought about a budget?</legend><div className="planner-choices">{plannerBudgetStates.map(state=><label className="planner-choice" key={state}><input type="radio" name="budget-state" checked={brief.budgetState===state} required onChange={()=>set('budgetState',state)}/><span><strong>{state}</strong></span><span className="planner-check"><Check size={15} aria-hidden="true"/></span></label>)}</div></fieldset>
            {brief.budgetState===plannerBudgetStates[0]&&<label>Approximate budget and currency <small>(optional)</small><input value={brief.budget} maxLength={100} onChange={event=>set('budget',event.target.value)} placeholder="e.g. ₦800,000 or $2,000–$3,000"/></label>}
            <p className="planner-note">A guide for our conversation, not a quote or commitment. We can refine the scope and budget together.</p>
          </>}
          {step===3&&<>
            <label>Your name<input required autoComplete="name" maxLength={150} value={brief.name} onChange={event=>set('name',event.target.value)} placeholder="Jane Doe"/></label>
            <label>Email address<input required type="email" autoComplete="email" maxLength={254} value={brief.email} onChange={event=>set('email',event.target.value)} placeholder="jane@example.com"/></label>
            <label>Organisation or brand <small>(optional)</small><input autoComplete="organization" maxLength={150} value={brief.organisation} onChange={event=>set('organisation',event.target.value)} placeholder="Your company or brand"/></label>
          </>}
          {step===4&&<>
            <dl className="planner-review">{briefSummary(brief).map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <button type="button" className="textlink planner-copy" onClick={copyBrief}><Clipboard size={16} aria-hidden="true"/>{copied?'Brief copied':'Copy my brief'}</button><p aria-live="polite" className="visually-hidden">{copied?'Your brief has been copied.':''}</p>
            <p className="planner-note">By sending, you agree that I can use these details to respond to your enquiry. You can also email me at <a href={'mailto:'+content.social.email}>{content.social.email}</a>.</p>
          </>}
          </div>
          <div hidden aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={event=>setHoneypot(event.target.value)}/></label></div>
          {error&&<p className="planner-error" role="alert">{error}</p>}
          <div className="planner-actions">{step>0?<button type="button" className="planner-back" disabled={status==='sending'} onClick={()=>go(step-1)}><ArrowLeft size={18} aria-hidden="true"/> Back</button>:<Link className="planner-back" to="/joseph#say-hello"><ArrowLeft size={18} aria-hidden="true"/> Quick enquiry</Link>}<button type="submit" className="pill" disabled={status==='sending'}>{status==='sending'?'Sending…':step===4?'Send my brief':'Continue'} <ArrowRight size={18} aria-hidden="true"/></button></div>
          {isPreview&&<p className="planner-note">Test mode · No message will be sent or saved.</p>}
        </form>}
      </div>
    </section>
  </PageFrame>;
}
