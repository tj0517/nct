import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/dictionaries";
import { getContent } from "@/lib/get-content";
import type { Locale } from "@/dictionaries";
import { localeMetadata } from "@/lib/seo-locale";
import {
  PRIVACY_PATH,
  PRIVACY_POLICY,
  PRIVACY_UPDATED,
  PRIVACY_UPDATED_LABEL,
} from "@/lib/privacy-policy";
import Footer from "@/components/Footer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: `${PRIVACY_POLICY[lang].title} — A Nice Cup of Tea`,
    ...(await localeMetadata(lang as Locale, PRIVACY_PATH)),
  };
}

/* E-mail addresses, web addresses and "uodo.gov.pl" in the policy text become
   links; a full stop that ends the sentence stays outside the link. */
const LINK = /([\w.+-]+@[\w-]+\.[\w.]+[a-z]|https?:\/\/[^\s]+[^\s.,)]|uodo\.gov\.pl)/g;

function linkify(text: string): ReactNode[] {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return part;
    const href = part.includes("@")
      ? `mailto:${part}`
      : part.startsWith("http")
        ? part
        : `https://${part}`;
    const external = !part.includes("@");
    return (
      <a
        key={i}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="underline underline-offset-2 break-words hover:text-accent-text"
      >
        {part}
      </a>
    );
  });
}

/** Privacy and cookie policy (Anthony 2026-12-13) — text in lib/privacy-policy.ts. */
export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getContent(lang as Locale);
  const policy = PRIVACY_POLICY[lang];

  return (
    <>
      <main className="bg-main-bg w-full">
        <article className="max-w-[760px] mx-auto px-5 md:px-16 pt-28 md:pt-40 pb-16 md:pb-24 flex flex-col gap-8 md:gap-10">
          <h1 className="font-fraunces font-bold text-[clamp(32px,5vw,56px)] leading-tight text-main">
            {policy.title}
          </h1>
          <p className="-mt-4 md:-mt-6 font-inter text-sm text-main/60">
            {PRIVACY_UPDATED_LABEL[lang]}:{" "}
            <time dateTime={PRIVACY_UPDATED}>
              {new Intl.DateTimeFormat(lang === "pl" ? "pl-PL" : "en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(PRIVACY_UPDATED))}
              {lang === "pl" ? " r." : ""}
            </time>
          </p>
          {policy.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-4">
              <h2 className="font-fraunces font-bold text-xl md:text-2xl text-main">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="font-inter text-base leading-relaxed text-main/80">
                  {linkify(p)}
                </p>
              ))}
            </section>
          ))}
        </article>
      </main>
      <Footer dict={dict.footer} site={dict.site} lang={lang as Locale} />
    </>
  );
}
