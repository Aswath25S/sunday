import { ArrowUpRight, Github, Linkedin, Mail, Globe } from "lucide-react";
import { PageHeading, Button } from "@/components/ui";
const role = "https://careers.sundayapp.com/jobs/8430086-founder-s-associate-data-ai-full-time-or-vie-for-eligible-candidates";
export const metadata = {
  title: "About Table Radar — Aswath Suresh",
  description: "A project by Aswath Suresh for his application to sunday’s Founder’s Associate, Data & AI role: turning public restaurant and competitor data into a useful working product.",
};
export default function Page() {
  return <div className="container page-body">
    <PageHeading eyebrow="ABOUT THIS PROJECT" variant="introduction"
      title={<>I’m <strong className="about-highlight">Aswath Suresh</strong>. I built Table Radar as part of my application for the <strong className="about-highlight">Founder’s Associate, Data &amp; AI</strong> role at sunday.</>}
      description="This project shows how I approach a business question and turn public data into a working product." />
    <article className="about-card">
      <h2>The questions behind the project</h2>
      <p>I started with two questions: which restaurant groups should sunday research for future sales conversations, and what are competitors announcing?</p>
      <p>Table Radar turns those questions into a ranked shortlist of restaurant groups, profiles with supporting evidence, and competitor news organised by period. My aim was to make the next research decision easier, with the reasoning and sources close at hand.</p>
      <h2>How the project relates to the role</h2>
      <p>The role brings together business analysis, competitive research, and building useful tools with data and AI. I built Table Radar to show how I would combine those skills to investigate a practical business problem.</p>
      <p>The project uses public restaurant records and website evidence to rank groups for further research. AI helps prepare competitor summaries during the build. Prepared questions and a SQL editor let readers explore the collected data in their browser.</p>
      <a className="source-link" href={role} target="_blank" rel="noreferrer">Read the role description <ArrowUpRight size={16} /></a>
      <h2>What still needs validation</h2>
      <p>This prototype uses a limited snapshot of public data. My next step would be to check the restaurant groupings and website signals with people who know the market, review the shortlist with a sales team, and test whether the ranking helps them find worthwhile conversations. The current scores indicate research priorities; they do not predict sales outcomes.</p>
      <Button href="/method/">Review the sources and limitations</Button>
      <section className="about-note" aria-labelledby="contact-heading">
        <div className="eyebrow">BUILT BY ASWATH SURESH</div>
        <h2 id="contact-heading">Contact</h2>
        <div className="contact-links">
          <a href="https://www.linkedin.com/in/aswathsuresh25/" target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn <ArrowUpRight size={16} /></a>
          <a href="https://github.com/Aswath25S" target="_blank" rel="noreferrer"><Github size={18} /> GitHub <ArrowUpRight size={16} /></a>
          <a href="https://aswath.app/" target="_blank" rel="noreferrer"><Globe size={18} /> Portfolio <ArrowUpRight size={16} /></a>
          <a href="mailto:aswathsureshjhu@gmail.com" aria-label="Email Aswath at aswathsureshjhu@gmail.com"><Mail size={18} /> Email</a>
        </div>
        <p>Built independently for my application. Not affiliated with or endorsed by sunday. Uses public data; no sunday internal data or brand assets.</p>
      </section>
    </article>
  </div>;
}
