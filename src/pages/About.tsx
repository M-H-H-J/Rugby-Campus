import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { usePageMeta } from '@/lib/usePageMeta';
import { CONTACT_EMAIL, HUGH_TITLE } from '@/config';
import { PAGE_META } from '@/data/pageMeta';
import HughPhoto from '@/components/HughPhoto';

export default function About() {
  usePageMeta(PAGE_META['/about'].title, PAGE_META['/about'].description);
  return (
    <div className="max-w-3xl mx-auto px-5 py-10 md:py-16">
      <header className="mb-8">
        <p className="kicker mb-3">About</p>
        <h1 className="font-heading text-[36px] md:text-[46px] text-ink leading-[1.06] mb-5">
          The resource I needed at 17.
        </h1>
        <p className="font-heading text-[19px] text-muted leading-[1.6]">
          Rugby Campus is a free guide to US college rugby: programs, levels, and how recruitment actually works.
        </p>
      </header>

      <figure className="mb-10 rounded-lg overflow-hidden bg-line">
        <HughPhoto photo="coachShirt" sizes="(min-width: 768px) 720px, 100vw" eager />
      </figure>

      <section className="mb-14">
        <div className="space-y-5 font-heading text-[17.5px] text-ink/85 leading-[1.75]">
          <p>
            Coming out of high school, I wanted to do something different: go to the US and play rugby. I went through an agency. They gave me recommendations. I could check <a href="https://www.niche.com" target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-2 hover:text-navy-deep">Niche</a> for academics and acceptance rates. What I could not see was how good any of those programs actually were at rugby. Coaches sold the dream. Every conversation made it sound like the best place to be.
          </p>
          <p>
            What I needed was a clear list of colleges: where they were, what level they played, how the system worked. I had no idea what Goff Rugby Report was. I did not understand NCR versus D1A. I was just trying to get over to study and play.
          </p>
          <p>
            I'm <strong className="font-semibold text-ink">Hugh Johnston</strong>, an Australian who joined Notre Dame College's rugby program in Ohio in fall 2019, at 17. My freshman year I was injured, but I was part of a team that played Rugby East against sides like Army, Navy, and Penn State. I captained the program in my junior and senior year, as the program moved from D1A to NCR D1 while still competing in the Rugby East. Then played PR7s and club rugby in Austin after I graduated. In fall 2023 I came back as the men's rugby head coach; that season we won the NCR D1 National Championship, going 9-1-1 for the season.
          </p>
          <p>
            Notre Dame College has since closed. The experience, the people, and the lessons stayed.
          </p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-8">
          <div className="w-36 sm:w-48 shrink-0 rounded-lg overflow-hidden bg-line">
            <HughPhoto photo="headshot" sizes="(min-width: 640px) 192px, 144px" />
          </div>
          <div className="min-w-0 space-y-5 font-heading text-[17.5px] text-ink/85 leading-[1.75]">
            <p>
              Being on both sides of recruiting calls, I was conscious that the decision potential athletes were about to make was a crucial one in their life. I was honest, upfront about Notre Dame College. We were a no-name college, without the best facilities, but we had a tight-knit group of boys from all across the world who all wanted to win. That honesty is some of the gap this site tries to fill.
            </p>
            <p>
              The best screening is still talking to coaches yourself, and visiting if you can. I never visited before I committed though, and it's okay if you can't. Talk to as many people as you can, write a list of pros and cons and go with your gut (and your head!).
            </p>
          </div>
        </div>
      </section>

      {/* Credentials — rule rows, not boxes */}
      <section className="mb-14">
        <p className="kicker mb-4">The short version</p>
        <dl>
          {[
            ['Player & captain', 'Notre Dame College (D1A, then NCR D1)'],
            ['After college', 'PR7s and club rugby in Austin, Texas'],
            ['Coach', HUGH_TITLE],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 py-4 border-b border-line">
              <dt className="text-[13px] text-faint sm:pt-0.5">{label}</dt>
              <dd className="text-[14.5px] font-medium text-ink sm:text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Questions — soft contact */}
      <section className="mb-14 py-6 border-y border-line">
        <p className="text-[15px] text-ink/85 leading-relaxed">
          Questions about a program? Something not right on the site?{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-navy font-medium hover:text-navy-deep transition-colors">
            Email me
          </a>.
        </p>
      </section>

      <div className="flex items-center justify-between py-6 border-t border-line">
        <p className="text-muted text-[14px]">Ready to look around?</p>
        <Link href="/map" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy hover:text-navy-deep transition-colors">
          Open the map <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
