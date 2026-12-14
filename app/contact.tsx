'use client';

import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';

const email = process.env.NEXT_PUBLIC_PORTFOLIO_EMAIL?.trim();
const configuredEmail = email && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? email : undefined;

function publicLink(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return url.href;
  } catch {
    return;
  }
}

const links = [
  { name:'Email', href:configuredEmail ? `mailto:${configuredEmail}` : undefined },
  { name:'GitHub', href:publicLink(process.env.NEXT_PUBLIC_PORTFOLIO_GITHUB) },
  { name:'LinkedIn', href:publicLink(process.env.NEXT_PUBLIC_PORTFOLIO_LINKEDIN) },
  { name:'Social profile', href:publicLink(process.env.NEXT_PUBLIC_PORTFOLIO_SOCIAL) },
];

export function Contact() {
  const [draft,setDraft]=useState(false);

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!configuredEmail)return;
    const form=new FormData(event.currentTarget);
    const name=String(form.get('name')).trim();
    const reply=String(form.get('reply')).trim();
    const message=String(form.get('message')).trim();
    if(!name||!reply||!message)return;
    const subject=encodeURIComponent('Portfolio inquiry from '+name);
    const body=encodeURIComponent(`From: ${name}\nReply to: ${reply}\n\n${message}`);
    window.location.href=`mailto:${configuredEmail}?subject=${subject}&body=${body}`;
    setDraft(true);
  }

  return <>
    <p>For project inquiries and collaborations.</p>
    <div className="contact-links">{links.filter(link=>link.href).map(link=><a key={link.name} href={link.href}>{link.name}</a>)}</div>
    {!configuredEmail&&<p className="placeholder" id="contact-status">A contact address is pending.</p>}
    {links.every(link=>!link.href)&&<p className="placeholder">Verified social links are pending.</p>}
    <form className="contact-form" onSubmit={submit} aria-label="Contact form" aria-describedby={configuredEmail?undefined:'contact-status'}>
      <fieldset disabled={!configuredEmail}>
        <label>Name<input name="name" autoComplete="name" required maxLength={100}/></label>
        <label>Email<input name="reply" type="email" autoComplete="email" required maxLength={160}/></label>
        <label>Message<textarea name="message" rows={4} required maxLength={1500}/></label>
        <button className="download-button"><Mail size={16}/> Open email draft</button>
      </fieldset>
      {draft&&<p className="placeholder" role="status">Send the draft from your email app.</p>}
    </form>
  </>;
}
