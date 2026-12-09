import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-primary px-12 py-12 text-white lg:flex lg:flex-col">
        <Link to="/login" className="relative z-10 inline-flex items-center gap-3" aria-label="Stepwise">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-highlight text-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 20V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 13c-5 0-8-3-8-7 4 0 8 2 8 7z" fill="currentColor" />
              <path d="M12 10c4 0 7-2.5 7-6-4 0-7 2-7 6z" fill="#EBA978" />
            </svg>
          </span>
          <span>
            <span className="block font-display text-xl font-extrabold">Stepwise</span>
            <span className="block text-xs text-white/60">Learning, one step at a time</span>
          </span>
        </Link>

        <div className="relative z-10 my-auto max-w-md py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-highlight">
            Demonstrate · Practise · Observe · Adapt
          </p>
          <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.15]">
            Everyday skills,
            <br />
            practised with
            <br />
            calm and care.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
            Stepwise gives teachers, learners and families one shared place to build routines — one
            clear step at a time.
          </p>

          <div className="mt-10 space-y-3">
            {[
              ['01', 'Demonstrate', 'A clear picture and a short instruction.'],
              ['02', 'Practise', 'One step at a time, at the learner’s pace.'],
              ['03', 'Observe & adapt', 'Home and school notes shape what comes next.'],
            ].map(([number, heading, text]) => (
              <div
                key={number}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4"
              >
                <span className="font-display text-sm font-bold text-highlight">{number}</span>
                <div>
                  <p className="text-sm font-semibold">{heading}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/60">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs leading-relaxed text-white/50">
          A learning support tool — not a diagnostic or clinical system.
        </p>

        <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full border-[28px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[22px] border-highlight/10" />
      </section>

      <section className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="lg:hidden">
          <Logo to="/login" />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted">{footer}</div>}
        </div>
        <p className="mx-auto w-full max-w-md text-xs text-muted lg:mx-0">
          Student information is private and only visible to the linked care team.
        </p>
      </section>
    </div>
  );
}
