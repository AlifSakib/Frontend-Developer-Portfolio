import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Download, Github, Linkedin, Mail, Check, MapPin, Briefcase } from 'lucide-react';
import { profile, resumeUrl, experiences } from '../data/portfolioData';
import { Magnetic, buttonStyles } from './ui';
import { trackEvent } from '../utils/analytics';
import heroImageWebp from '../../assets/hero/personal-photo.webp';
import heroImageJpeg from '../../assets/hero/personal-photo.jpeg';

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.21, 0.47, 0.32, 0.98] as const },
});

/** Current time in Dhaka, filled in after mount so the prerendered HTML never shows a stale time. */
function useDhakaTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export const Hero: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const dhakaTime = useDhakaTime();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const iconLink =
    'grid h-11 w-11 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white';

  return (
    <section id="home" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      {/* Background: dotted grid + soft colour glows */}
      <div aria-hidden className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-linear-to-r from-brand-400/25 via-violet-400/20 to-sky-400/25 blur-3xl dark:from-brand-600/20 dark:via-violet-600/15 dark:to-sky-600/15" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="text-center lg:text-left">
          {profile.isOpenToWork && (
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {profile.statusText}
            </motion.div>
          )}

          <motion.p {...fadeUp(0.08)} className="mt-6 text-lg font-medium text-zinc-600 dark:text-zinc-400">
            Hi, I'm {profile.name} <span className="inline-block origin-[70%_70%] motion-safe:animate-[wave_2.4s_ease-in-out_2]">👋</span>
          </motion.p>

          <motion.h1
            {...fadeUp(0.16)}
            className="mt-3 text-4xl leading-[1.08] font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-white"
          >
            I build <span className="text-gradient">complex, interactive</span> frontends that feel simple to use.
          </motion.h1>

          <motion.p {...fadeUp(0.24)} className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg lg:mx-0 dark:text-zinc-400">
            {profile.intro}
          </motion.p>

          <motion.div {...fadeUp(0.32)} className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Magnetic>
              <a href="#highlights" className={buttonStyles.primary}>
                See my work <ArrowRight className="h-4 w-4" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={resumeUrl}
                download="Alif_Sakib_Frontend_Developer_CV.pdf"
                onClick={() => trackEvent('resume_download', 'Resume', 'Hero')}
                className={buttonStyles.secondary}
              >
                <Download className="h-4 w-4" /> Download CV
              </a>
            </Magnetic>
          </motion.div>

          <motion.div {...fadeUp(0.4)} className="mt-6 flex items-center justify-center gap-2.5 lg:justify-start">
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className={iconLink} aria-label="GitHub">
              <Github className="h-[18px] w-[18px]" />
            </a>
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className={iconLink} aria-label="LinkedIn">
              <Linkedin className="h-[18px] w-[18px]" />
            </a>
            <button
              onClick={copyEmail}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-600 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white" aria-label={`Copy email address ${profile.email}`}>
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Mail className="h-4 w-4" />}
              <span>{copied ? 'Email copied!' : profile.email}</span>
            </button>
          </motion.div>
        </div>

        {/* Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm"
        >
          <div className="relative">
            <div aria-hidden className="absolute -inset-3 rotate-3 rounded-[2.5rem] bg-linear-to-br from-brand-500 via-violet-500 to-sky-400 opacity-80 blur-[2px]" />
            <div className="relative overflow-hidden rounded-[2.25rem] border-4 border-white bg-zinc-100 shadow-2xl dark:border-zinc-900 dark:bg-zinc-900">
              <picture>
                <source srcSet={heroImageWebp} type="image/webp" />
                <img
                  src={heroImageJpeg}
                  alt={`Portrait of ${profile.name}`}
                  width={400}
                  height={480}
                  fetchPriority="high"
                  className="aspect-[5/6] w-full object-cover object-[center_20%]"
                />
              </picture>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="absolute -left-4 bottom-10 flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:-left-10 dark:border-zinc-800 dark:bg-zinc-900/95"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                <Briefcase className="h-4 w-4" />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">Currently at</span>
                <span className="block text-sm font-semibold text-zinc-900 dark:text-white">{experiences[0].company}</span>
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.75, duration: 0.5 }}
              className="absolute -right-3 top-8 rounded-2xl border border-zinc-200 bg-white/95 px-4 py-3 text-center shadow-xl backdrop-blur sm:-right-8 dark:border-zinc-800 dark:bg-zinc-900/95"
            >
              <span className="block text-2xl font-extrabold text-zinc-900 dark:text-white">{profile.yearsOfExperience}</span>
              <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">years building UIs</span>
            </motion.div>

            </div>

            <div className="mt-6 flex items-center justify-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
              <MapPin className="h-4 w-4" /> {profile.location}
            {dhakaTime && (
              <span className="text-zinc-400 dark:text-zinc-500">
                · <span className="tabular-nums">{dhakaTime}</span> local time
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
