import React, { useState } from 'react';
import { profile } from '../data/portfolioData';
import { useCopy } from '../lib/useCopy';
import { trackEvent } from '../utils/analytics';
import { Section, buttonStyles, linkStyle } from './ui';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const inputClass =
  'mt-1.5 w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-ink transition-colors placeholder:text-muted hover:border-muted focus:border-pen';

export const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [status, setStatus] = useState<Status>('idle');
  const { copied, copy } = useCopy((email) => (window.location.href = `mailto:${email}`));
  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Hidden field that people never see but simple bots fill in
    if (form.website) return setStatus('sent');

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    // Without EmailJS keys, fall back to the visitor's own mail app
    if (!serviceId || !templateId || !publicKey) {
      const body = encodeURIComponent(`${form.message}\n\n${form.name} (${form.email})`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${form.name}`)}&body=${body}`;
      return;
    }

    setStatus('sending');
    try {
      // Loaded on demand: most visitors never send a message
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: form.name,
          from_email: form.email,
          subject: `Portfolio message from ${form.name}`,
          message: form.message,
          to_email: profile.email,
        },
        publicKey
      );
      trackEvent('contact_form_submit', 'Contact');
      setStatus('sent');
      setForm({ name: '', email: '', message: '', website: '' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <Section id="contact" className="border-t border-line bg-canvas">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div>
          <h2 id="contact-title" className="text-4xl leading-[1.05] font-bold tracking-[-0.025em] sm:text-5xl">
            Have a role or a project in mind? <span className="marker">Let's talk.</span>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            I'm open to full-time frontend roles and freelance work. Send a message and I'll get back to you within a day or two.
          </p>
          <p className="mt-8">
            <a href={`mailto:${profile.email}`} className={`${linkStyle} font-display text-2xl break-all sm:text-3xl`}>
              {profile.email}
            </a>
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <button type="button" onClick={() => copy(profile.email)} className={linkStyle} aria-live="polite">
              {copied ? 'Address copied' : 'Copy address'}
            </button>
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className={linkStyle}>LinkedIn</a>
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className={linkStyle}>GitHub</a>
          </div>
        </div>

        {status === 'sent' ? (
          <div role="status" className="self-start border-l-4 border-ok pl-6">
            <h3 className="text-2xl font-bold">Message sent. Thank you!</h3>
            <p className="mt-2 text-muted">I'll reply to you by email soon.</p>
            <button type="button" onClick={() => setStatus('idle')} className={`${linkStyle} mt-4`}>
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block font-semibold">
                Your name
                <input required name="name" autoComplete="name" value={form.name} onChange={set('name')} className={`${inputClass} font-normal`} />
              </label>
              <label className="block font-semibold">
                Your email
                <input required type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} className={`${inputClass} font-normal`} />
              </label>
            </div>
            <label className="block font-semibold">
              Message
              <textarea
                required
                name="message"
                rows={6}
                placeholder="A bit about the role or project"
                value={form.message}
                onChange={set('message')}
                className={`${inputClass} resize-y font-normal`}
              />
            </label>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={set('website')} className="hidden" />

            {status === 'error' && (
              <p role="alert" className="border-l-4 border-markup pl-4">
                Your message couldn't be sent. Please email me directly at {profile.email}; what you wrote is still in the form.
              </p>
            )}

            <button type="submit" disabled={status === 'sending'} className={`${buttonStyles.primary} disabled:opacity-60`}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </Section>
  );
};
