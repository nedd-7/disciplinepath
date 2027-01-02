import { Link } from "@tanstack/react-router";
import { SUPPORT_EMAIL } from "@/lib/support";

export type LegalSection = { title: string; body: string[] };

/** The terms and the privacy policy. Anyone can read them without an account. */
export function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-black">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4">
          <Link to="/" className="dp-wide py-5 text-2xl uppercase leading-none text-gold">
            Discipline
          </Link>
          <Link
            to="/"
            className="flex min-h-11 items-center text-sm font-semibold text-white underline-offset-4 hover:underline"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <h1 className="dp-wide text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">Discipline Path. Last changed December 2026.</p>
        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-bold">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-2 leading-relaxed text-neutral-700">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <section>
            <h2 className="text-lg font-bold">Questions</h2>
            <p className="mt-2 text-neutral-700">
              Write to{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-black py-8 text-neutral-300">
        <div className="mx-auto max-w-3xl px-4 text-xs">
          <Link
            to="/"
            className="dp-wide mb-4 block w-fit text-[2.5rem] uppercase leading-none text-gold lg:text-6xl"
          >
            Discipline
          </Link>
          <p>Copyright ©2026 DP. All rights reserved.</p>
          <p className="mt-2 flex flex-wrap gap-x-3">
            <Link to="/terms" className="underline underline-offset-2 hover:text-white">
              Terms of Service
            </Link>
            <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-white">
              Privacy Policy
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
