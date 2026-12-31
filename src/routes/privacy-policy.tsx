import { createFileRoute, Link } from "@tanstack/react-router";
import { DPMark } from "@/components/dp/motivation";

export const Route = createFileRoute("/privacy-policy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Privacy Policy — Discipline Path" },
      {
        name: "description",
        content: "What Discipline Path saves about you, who can see it, and how to erase it.",
      },
      { property: "og:title", content: "Privacy Policy — Discipline Path" },
      {
        property: "og:description",
        content: "What Discipline Path saves about you, who can see it, and how to erase it.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: PrivacyPolicyPage,
});

const EMAIL = "disciplinepathapp@gmail.com";

/** Anyone can read this without an account. Keep it true when the app changes. */
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. What we save",
    body: [
      "Your account: name, email and login. Your password is stored scrambled, so nobody can read it.",
      "Your health answers: age, height, weight, injuries, medication, allergies, and conditions such as a heart or kidney problem, diabetes or pregnancy.",
      "What you do in the app: workouts, weights lifted, food, check-ins, progress photos, notes, bookings with the place you chose, and messages.",
      "Your signed form, and which plan you have.",
      "If you turn on notifications, the address your browser uses to receive them. If you say what you ate, your phone or browser company turns your voice into text, and we only get the text.",
    ],
  },
  {
    title: "2. What we use it for",
    body: [
      "To build your workouts and meals, warn you about allergies and health problems, coach you, take payments and send you messages about your account.",
      "We do not sell your information and we do not use it for ads.",
    ],
  },
  {
    title: "3. Who can see it",
    body: [
      "If your plan includes coaching, your coach can read your food, progress, check-ins, photos, notes, bookings and messages. Your coach can read your health answers once you agree to share them. Other clients never see your information.",
      "These companies help us run the app and only get what they need for it: Supabase keeps the database, Netlify runs the website, Stripe takes the payments, and Google handles Google login, sends our emails and supplies the letter styles on our pages. When you search for a food, the words you type are looked up in the food database of the U.S. Department of Agriculture, without your name.",
      "We never see or save your full card number. Stripe does that.",
      "When the app is in the Apple App Store and Google Play, Apple and Google will know if you download it there. Their own privacy rules cover that.",
    ],
  },
  {
    title: "4. If you log in with Google",
    body: [
      "Google gives us your name, your email and your profile picture. We only use them to make your account and log you in. We cannot see your Gmail, your contacts or your files.",
    ],
  },
  {
    title: "5. How long we keep it",
    body: [
      "We keep your information until you erase it or delete your account. We keep your signed form after that, as proof of what you agreed to. Stripe keeps payment records as the law requires.",
    ],
  },
  {
    title: "6. What you can do",
    body: [
      "Log in and open Privacy & data to download your information, erase it or delete your account. Erasing your health answers also takes them away from your coach.",
      "Your browser saves what keeps you logged in and some of your choices. We do not use tracking cookies.",
    ],
  },
  {
    title: "7. Age",
    body: ["The app is for people who are 18 or older."],
  },
  {
    title: "8. Changes",
    body: ["If we change this page in a way that matters to you, we will tell you in the app."],
  },
];

function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <DPMark />
            <span className="dp-display text-sm font-black uppercase tracking-[0.28em]">DP</span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="dp-wide text-3xl sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-muted-foreground">Discipline Path. Last changed December 2026.</p>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((s) => (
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
              <a href={`mailto:${EMAIL}`} className="underline">
                {EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-black py-8 text-neutral-300">
        <div className="mx-auto max-w-3xl px-4 text-xs">
          <p className="dp-wide mb-4 text-[2.5rem] uppercase leading-none text-gold lg:text-6xl">
            Discipline
          </p>
          <p>Copyright ©2026 DP. All rights reserved.</p>
          <p className="mt-2 flex flex-wrap gap-x-3">
            <Link to="/terms" className="underline underline-offset-2 hover:text-white">
              Terms of Service
            </Link>
            <Link to="/privacy" className="underline underline-offset-2 hover:text-white">
              Privacy &amp; data
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
