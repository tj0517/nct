import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/dictionaries";
import { getContent } from "@/lib/get-content";
import type { Locale } from "@/dictionaries";
import { localeMetadata, socialMetadata } from "@/lib/seo-locale";
import CourseHero from "@/components/CourseHero";
import CourseTestimonial from "@/components/CourseTestimonial";
import CourseHelp from "@/components/CourseHelp";
import CourseContact from "@/components/CourseContact";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

// Anthony's re-cut artwork, 2026-10-12: used at the canvas he supplied, with
// only the white paper keyed out. Wider than the old cut-out because this one
// keeps the cane. The ratio drives the hero's aspect box.
const RABBIT = { src: "/images/heroes/rabbit-business-hero.png", width: 1014, height: 1551 };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getContent(lang as Locale);
  return {
    title: dict.business.meta.title,
    description: dict.business.meta.description,
    ...(await localeMetadata(lang as Locale, "/business")),
    ...socialMetadata(lang as Locale, dict.business.meta.title, dict.business.meta.description),
  };
}

/** Course landing page — same structure as the Adults template. */
export default async function BusinessPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getContent(lang as Locale);
  const d = dict.business;

  return (
    <>
      <main className="bg-main-bg flex flex-col items-center w-full">
        <div className="max-w-[1440px] mx-auto w-full">
          <CourseHero dict={d.hero} illustration={RABBIT} />
        </div>

        <AnimatedSection direction="up" className="w-full">
          <CourseTestimonial dict={d.testimonial} lang={lang as Locale} />
        </AnimatedSection>

        <AnimatedSection direction="up" className="w-full">
          <CourseHelp dict={d.help} />
        </AnimatedSection>

        <AnimatedSection direction="up" className="w-full">
          <CourseContact dict={dict.contactForm} site={dict.site} />
        </AnimatedSection>
      </main>

      <AnimatedSection direction="up" delay={0.1}>
        <Footer dict={dict.footer} site={dict.site} lang={lang as Locale} />
      </AnimatedSection>
    </>
  );
}
