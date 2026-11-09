import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Mail, Globe } from "lucide-react";
import { PageHeading, Button } from "@/components/ui";
const role = "https://careers.sundayapp.com/jobs/8430086-founder-s-associate-data-ai-full-time-or-vie-for-eligible-candidates";
export const metadata = {
  title: "Why I built Table Radar — Aswath Suresh",
  description: "A project by Aswath Suresh for his application to sunday’s Founder’s Associate, Data & AI role: turning public restaurant and competitor data into a useful working product.",
};
export default function Page() {
  return <div className="container page-body">
    <PageHeading eyebrow="ABOUT THIS PROJECT" title="Why I built Table Radar"
      description={<>I’m <strong className="about-highlight">Aswath Suresh</strong>. I built this project as part of my application for the <strong className="about-highlight">Founder’s Associate, Data &amp; AI</strong> role at sunday, to show how I approach a business question and turn data into a working product.</>} />
    <article className="about-card">
      <h2>Start with a useful business question</h2>
      <p>Which restaurant groups should sunday research for its next sales conversations, and what are competitors announcing?</p>
      <p>I wanted to make those questions practical: a shortlist you can filter, restaurant profiles with evidence you can check, and competitor news you can read by period. The aim is to help someone decide what to investigate next, with the reasoning close at hand.</p>
      <h2>Why this project fits the role</h2>
      <p>The role brings together business analysis, competitive research, and building useful tools with data and AI. I built Table Radar to demonstrate that combination through a product you can explore, rather than describing it only in an application.</p>
      <p>The project connects public restaurant records and website evidence to group rankings, uses AI at build time to help prepare competitor summaries, and makes the collected data available for questions in the browser.</p>
      <a className="source-link" href={role} target="_blank" rel="noreferrer">Read the role description <ArrowUpRight size={16} /></a>
      <h2>What I’d validate next</h2>
      <p>This is an independent prototype with a preliminary real-data snapshot. I’d next check the restaurant groupings and website signals with people who know the market, review the shortlist with a sales team, and test whether the ranking helps them find worthwhile conversations. The current scores are research priorities, not proven sales outcomes.</p>
      <Button href="/method/">Review the sources and limitations</Button>
      <section className="about-note" aria-labelledby="contact-heading">
        <div className="eyebrow">BUILT BY ASWATH SURESH</div>
        <h2 id="contact-heading">Let’s connect</h2>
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
