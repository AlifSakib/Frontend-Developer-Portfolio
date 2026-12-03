import React, { useState } from 'react';
import { Mail, Linkedin, Github, Send, Check, Copy, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { profile } from '../data/portfolioData';
import { Reveal, Section } from './ui';
import { trackEvent } from '../utils/analytics';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const inputClass =
  'w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 transition outline-none focus:border-white/40 focus:bg-white/15';

export const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    // Without EmailJS keys, fall back to the visitor's own mail app
    if (!serviceId || !templateId || !publicKey) {
      const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${form.name}`)}&body=${body}`;
      return;
    }

    setStatus('sending');
    setError('');
    try {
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
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
      setError(`Something went wrong sending your message. Please email me directly at ${profile.email}.`);
    }
  };

  return (
    <Section id="contact">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-zinc-900 px-6 py-12 sm:px-12 sm:py-16 dark:bg-zinc-900/80 dark:ring-1 dark:ring-zinc-800">
          <div aria-hidden className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />

          <div className="relative grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-sm font-semibold tracking-[0.18em] text-brand-300 uppercase">Contact</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Have a role or a project in mind? Let's talk.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-300">
                I'm open to full-time frontend roles and freelance work. Send a message and I'll get back to you within a day or two.
              </p>

              <div className="mt-8 space-y-3">
                <button
                  onClick={copyEmail}
                  className="group flex w-full max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:bg-white/10"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white">
                    <Mail className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs text-zinc-400">Email</span>
                    <span className="block text-sm font-semibold text-white">{profile.email}</span>
                  </span>
                  <span className="text-zinc-400 transition group-hover:text-white">
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </span>
                  <span className="sr-only" aria-live="polite">{copied ? 'Email copied' : ''}</span>
                </button>

                <div className="flex gap-3">
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                </div>
              </div>
            </div>

            {status === 'sent' ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-emerald-400" />
                <h3 className="mt-4 text-xl font-bold text-white">Message sent. Thank you!</h3>
                <p className="mt-2 text-sm text-zinc-300">I'll reply to you by email soon.</p>
                <button onClick={() => setStatus('idle')} className="mt-6 text-sm font-semibold text-brand-300 hover:text-white">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="sr-only">Your name</span>
                    <input
                      required
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="sr-only">Your email</span>
                    <input
                      required
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="Your email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="sr-only">Message</span>
                  <textarea
                    required
                    name="message"
                    rows={6}
                    placeholder="Tell me a bit about the role or project…"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={`${inputClass} resize-none`}
                  />
                </label>

                {status === 'error' && (
                  <p role="alert" className="flex items-start gap-2 rounded-2xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:-translate-y-0.5 hover:bg-zinc-100 disabled:translate-y-0 disabled:opacity-70 sm:w-auto"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send message <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </Section>
  );
};
