import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import './studio-faq.css';

const topics = [
  { name: 'Getting started', questions: [
    ['What kind of projects do you take on?', 'I work with individuals, businesses and organisations on brand direction, websites, digital products and the systems behind them. I’m particularly interested in ideas that bring creativity and technology together.'],
    ['Can you help me build a brand from scratch?', 'Yes. We can define what makes your brand distinctive, clarify who it serves, develop its visual direction and plan how it shows up online. A website and content templates can be part of that work.'],
    ['Do I need everything figured out before getting in touch?', 'No. Tell me where you are, what you want to achieve and what is holding you back. We can work out a sensible starting point together.'],
    ['What happens after I make an enquiry?', 'I’ll review your idea and, if it looks like a good fit, arrange a conversation to understand your goals, priorities and constraints. We can then agree on the scope and next steps.'],
  ] },
  { name: 'Budget & timing', questions: [
    ['How much will my project cost?', 'The fee depends on the scope, complexity and timeline. Once I understand what you need, I’ll put together a proposal outlining the deliverables, milestones and fee. We agree on those before starting.'],
    ['How long will it take?', 'A focused website and a custom digital product have very different timelines. The proposal will set out an estimated schedule based on the work, content readiness and review cycles.'],
    ['How do payments work?', 'Payment amounts, dates and any milestones are agreed in the proposal. We’ll make these clear before the work begins.'],
    ['Can we start small and build more later?', 'Absolutely. We can identify the most useful first version and plan future improvements in stages, so your brand or product has a sensible foundation as it grows.'],
  ] },
  { name: 'Working together', questions: [
    ['Can we work together remotely?', 'Yes. We can use video calls, shared documents and review links to collaborate from different locations. We’ll agree on a communication rhythm and time zones that work for both of us.'],
    ['Do I need to provide photographs and copy?', 'If you already have materials, we’ll review them together. If you are starting from scratch, content direction, copy development or a photography brief can be included in the scope.'],
    ['Will I be involved in the design process?', 'Yes. We agree on a direction early and review the work at key milestones. I’ll explain the decisions behind the design and make space for your feedback.'],
    ['Do you take on existing websites or systems?', 'Yes, when the existing setup and goals are a good fit. I’ll assess the current site or code, identify what can be improved and recommend a focused update or a more substantial rebuild.'],
  ] },
  { name: 'Launch & support', questions: [
    ['Will my website work on phones and tablets?', 'Responsive layouts, keyboard access, readability and practical performance checks are part of website development. We’ll review the result across relevant screen sizes before launch.'],
    ['Can I update the website myself?', 'Where it makes sense, the project can include a content management system and guidance for updating it. We’ll agree on the editing needs early, so the right tools are built in.'],
    ['Who owns the work after launch?', 'The proposal will clarify the agreed ownership and handover of deliverables, including relevant accounts and source files. Third-party fonts, software and services remain subject to their own licences and terms.'],
    ['Can you help after launch?', 'Yes. Handover, ongoing support, feature development or digital brand growth can be agreed separately, depending on what your project needs.'],
  ] },
];

export function StudioFaq() {
  const [active, setActive] = useState(0);
  const topic = topics[active];
  return <section className="wrap section faq" id="faq" aria-labelledby="faq-title">
    <div>
      <p className="eyebrow">06 / A few things you might ask</p>
      <h2 id="faq-title">Good to <em>know.</em></h2>
      <p>From the first conversation to life after launch, here are answers to the questions that matter when choosing a creative and technical partner.</p>
      <a className="textlink faq-contact" href="#contact">Have another question? <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true"/></a>
    </div>
    <div>
      <div className="faq-topics" role="group" aria-label="Question topics">
        {topics.map((item,index) => <button type="button" key={item.name} aria-pressed={active === index} aria-controls="faq-questions" onClick={()=>setActive(index)}>{item.name}</button>)}
      </div>
      <p className="faq-topic-count" role="status">{topic.name} · {topic.questions.length} questions</p>
      <div className="faq-list" id="faq-questions" aria-label={topic.name}>
        {topic.questions.map(([question,answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}
      </div>
    </div>
  </section>;
}
