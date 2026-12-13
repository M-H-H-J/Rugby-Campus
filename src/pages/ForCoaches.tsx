import { Check } from 'lucide-react';
import { usePageMeta } from '@/lib/usePageMeta';
import { PAGE_META } from '@/data/pageMeta';
import ContactForm from '@/components/ContactForm';

export default function ForCoaches() {
  const meta = PAGE_META['/for-coaches'];
  usePageMeta(meta.title, meta.description, meta.fullTitle);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 md:py-16">
      <header className="max-w-3xl mb-14">
        <p className="kicker mb-3">For college coaches</p>
        <h1 className="font-heading text-[38px] md:text-[48px] leading-[1.05] text-ink mb-6">
          Make sure your program's profile is right
        </h1>
        <p className="font-heading text-[19px] text-muted leading-[1.6]">
          Rugby Campus is a free guide to US college rugby for international players and their parents. Your program is already on the map. Checking your profile is free, and it's the most useful thing you can do for the players looking at it.
        </p>
      </header>

      <section className="grid lg:grid-cols-12 gap-12 mb-16">
        <div className="lg:col-span-7">
          <h2 className="font-heading text-[26px] text-ink mb-6">Verify or update your profile (free)</h2>
          {[
            ['Check the details', 'Head coach, coach email or recruitment form, conference, squad size and description. If anything is out of date, tell me what it should say.'],
            ['Send corrections or updates', 'A new coach, a new email, a recruitment form, recent results. Corrections go live within a day. There is no cost and nothing to sign up for.'],
          ].map(([t, d], i) => (
            <div key={t} className={`flex gap-5 py-5 ${i > 0 ? 'border-t border-line' : ''}`}>
              <span className="font-heading text-[30px] text-navy leading-none w-9 flex-shrink-0">{i + 1}</span>
              <div>
                <h3 className="font-body font-semibold text-[15px] text-ink mb-1.5">{t}</h3>
                <p className="text-muted text-[14px] leading-relaxed max-w-xl">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 border-t border-ink pt-5">
            <p className="kicker mb-3">Who the site is for</p>
            <ul className="space-y-3">
              {[
                'International players from Australia, NZ, UK, Ireland, South Africa, Pacific Islands',
                'Parents doing the research before any agency gets involved',
                'US high-school players comparing programs beyond their region',
              ].map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[14px] text-ink/85">
                  <Check size={15} className="text-navy mt-[3px] flex-shrink-0" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <section id="inquire" className="scroll-mt-24 bg-dark rounded-lg p-8 md:p-12 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <p className="kicker mb-3 !text-white/80">Get in touch</p>
          <h2 className="font-heading text-[28px] text-white leading-[1.15] mb-4">Verify or update your program</h2>
          <p className="text-white/55 text-[14.5px] leading-relaxed">
            Tell me which program you coach and what should change. I'll come back to you personally.
          </p>
        </div>
        <div className="lg:col-span-7">
          <ContactForm type="program_profile" dark submitLabel="Send" messagePlaceholder="Program, your role, and what should change…" />
        </div>
      </section>
    </div>
  );
}
