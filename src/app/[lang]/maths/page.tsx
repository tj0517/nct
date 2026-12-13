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

// Anthony's re-cut artwork, 2026-10-11: used at the canvas he supplied, with
// only the white paper keyed out. The ratio drives the hero's aspect box.
const ALICE = {
  src: "/images/heroes/alice-hero.png",
  width: 1038,
  height: 1515,
  fit: "tall",
  // Only two paragraphs here, so the lane's default of two would reserve the
  // whole block and change nothing — the closing line alone stands beside her.
  besideParagraphs: 1,
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getContent(lang as Locale);
  return {
    title: dict.maths.meta.title,
    description: dict.maths.meta.description,
    ...(await localeMetadata(lang as Locale, "/maths")),
    ...socialMetadata(lang as Locale, dict.maths.meta.title, dict.maths.meta.description),
  };
}

/** Course landing page — same structure as the Adults template. */
export default async function MathsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getContent(lang as Locale);
  const d = dict.maths;

  return (
    <>
      <main className="bg-main-bg flex flex-col items-center w-full">
        <div className="max-w-[1440px] mx-auto w-full">
          <CourseHero dict={d.hero} illustration={ALICE} />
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
