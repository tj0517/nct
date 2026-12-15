import { notFound } from "next/navigation";
import { hasLocale } from "@/dictionaries";
import { getContent } from "@/lib/get-content";
import { getPolishLive } from "@/lib/polish-live";
import type { Locale } from "@/dictionaries";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import About from "@/components/About";
import WhoWeTeach from "@/components/WhoWeTeach";
import Teachers from "@/components/Teachers";
import Testimonials from "@/components/Testimonials";
import Pricing from "@/components/Pricing";
import BookingBanner from "@/components/BookingBanner";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import TrustBarAnimated from "@/components/TrustBarAnimated";
import WhoWeTeachAnimated from "@/components/WhoWeTeachAnimated";
import TeachersAnimated from "@/components/TeachersAnimated";
import PricingAnimated from "@/components/PricingAnimated";
import MapSection from "@/components/MapSection";
import SectionBgReveal from "@/components/SectionBgReveal";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getContent(lang as Locale);
  const polishLive = await getPolishLive();

  return (
    <>
      <main className="bg-main-bg flex flex-col items-center w-full">
        {/* Hero fills the viewport on phones (see Hero.tsx); the next section
            (About) begins cleanly below the fold. */}
        <div className="flex flex-col w-full">
          <div className="max-w-[1440px] mx-auto w-full flex-1 flex flex-col">
            <Hero dict={dict.hero} />
          </div>
        </div>
        <div id="about" className="max-w-[1440px] mx-auto w-full mt-8 md:mt-16">
          <AnimatedSection direction="up">
            <About dict={dict.about} />
          </AnimatedSection>
        </div>
        <div className="max-w-[1440px] mx-auto w-full py-4 md:py-6 px-5 md:px-16 mt-8 md:mt-16">
          <TrustBarAnimated>
            <TrustBar dict={dict.trustBar} />
          </TrustBarAnimated>
        </div>
        <div id="courses" className="w-full mt-8 md:mt-16 scroll-mt-20">
          <WhoWeTeachAnimated>
            <WhoWeTeach dict={dict.whoWeTeach} lang={lang as Locale} polishLive={polishLive} />
          </WhoWeTeachAnimated>
        </div>
        <SectionBgReveal className="w-full">
          {/* Negative margin: the course card above overlaps this section's
              top by 8rem (WhoWeTeach -mb-32), so a #teachers jump lands with
              the heading just under the fixed header, not the card's tail. */}
          <div id="teachers" className="w-full -scroll-mt-12">
            <TeachersAnimated>
              <Teachers dict={dict.teachers} />
            </TeachersAnimated>
          </div>
        </SectionBgReveal>
        <div id="pricing" className="w-full scroll-mt-20">
          <PricingAnimated>
            <Pricing dict={dict.pricing} />
          </PricingAnimated>
        </div>
        <div id="testimonials" className="w-full scroll-mt-20">
          <Testimonials dict={dict.testimonials} lang={lang as Locale} />
        </div>
        <div className="max-w-[1440px] mx-auto w-full mt-8 md:mt-16">
          <AnimatedSection direction="up">
            <MapSection dict={dict.map} />
          </AnimatedSection>
        </div>
      </main>
      <SectionBgReveal>
        <AnimatedSection direction="up">
          <BookingBanner dict={dict.contactForm} site={dict.site} />
        </AnimatedSection>
      </SectionBgReveal>
      <AnimatedSection direction="up" delay={0.1}>
        <Footer dict={dict.footer} site={dict.site} lang={lang as Locale} />
      </AnimatedSection>
    </>
  );
}
