import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/dp/legal-page";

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
const SECTIONS: LegalSection[] = [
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
    <LegalPage title="Privacy Policy" sections={SECTIONS}>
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
    </LegalPage>
  );
}
