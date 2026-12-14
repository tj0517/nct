import "server-only";
import type { Locale, Dictionary } from "@/dictionaries";
import { getDictionary } from "@/dictionaries";
import { sanityFetch } from "@/sanity/fetch";
import { imageUrl } from "@/sanity/image";
import type { SanityImageSource } from "@sanity/image-url";
import {
  homepageQuery,
  headerQuery,
  footerQuery,
  siteSettingsQuery,
  formsAndBookingQuery,
  teachersQuery,
  testimonialsQuery,
  adultsPageQuery,
  businessPageQuery,
  childrenPageQuery,
  mathsPageQuery,
  universityPageQuery,
  faqPageQuery,
} from "@/sanity/queries";

/**
 * Reads the homepage, header, footer, the five course pages and the FAQ from
 * Sanity and maps them onto the shape the components already consume
 * (`Dictionary`), so no component needs to know where its text came from.
 *
 * Precedence is per field: the page language, then English, then `en.json`.
 * An absent document, an absent field or an empty string all fall through to
 * `en.json`, and a Sanity outage falls through for everything — a CMS failure
 * can never blank the page.
 *
 * Field placement follows `docs/sanity-content-map.md`.
 */

/* ── localized value helpers ── */

type Localized = { en?: string | null; pl?: string | null };

function isFilled(v: unknown): v is string {
  return typeof v === "string" && v.trim() !== "";
}

/** Localized field -> string, falling back language -> EN -> `en.json`. */
function t(
  field: Localized | null | undefined,
  locale: Locale,
  fallback: string
): string {
  const inLocale = field?.[locale];
  if (isFilled(inLocale)) return inLocale;
  if (isFilled(field?.en)) return field.en;
  return fallback;
}

/** Plain (untranslated) field — hrefs, proper nouns. */
function s(value: unknown, fallback: string): string {
  return isFilled(value) ? value : fallback;
}

/**
 * A person's name. Names are one untranslated field, but Polish writes the
 * title in lower case: "Dr Rishi Handa" on /en, "dr Rishi Handa" on /pl.
 */
function personName(name: string, locale: Locale): string {
  return locale === "pl" ? name.replace(/^Dr\b/, "dr") : name;
}

/**
 * Maps a Sanity array onto the matching `en.json` array. An absent or empty
 * array falls back wholesale; otherwise each item is mapped, with the
 * same-position `en.json` item as its per-field fallback.
 */
function list<S, F>(
  items: S[] | null | undefined,
  fallbacks: F[],
  map: (item: S, fallback: F | undefined) => F
): F[] {
  if (!items || items.length === 0) return fallbacks;
  return items.map((item, i) => map(item, fallbacks[i]));
}

/* ── Sanity document shapes (only the fields read below) ── */

type Img = SanityImageSource | null | undefined;

type HomepageDoc = {
  hero?: Record<string, Localized>;
  about?: {
    heading?: Localized;
    body?: Localized;
    cta?: Localized;
    image?: Img;
    imageAlt?: Localized;
    /** Plain URL, not translated. */
    videoUrl?: string;
  };
  trustBar?: { badges?: { heading?: Localized; cta?: Localized; description?: Localized }[] };
  whoWeTeach?: {
    label?: Localized;
    heading?: Localized;
    categories?: { name?: Localized; href?: string; description?: Localized }[];
  };
  teachersSection?: { label?: Localized; heading?: Localized };
  pricing?: Record<string, Localized>;
  testimonialsSection?: { label?: Localized; heading?: Localized };
  mapSection?: { label?: Localized; heading?: Localized; description?: Localized };
};

type HeaderDoc = {
  coursesLabel?: Localized;
  courseLinks?: { label?: Localized; href?: string }[];
  navLinks?: { label?: Localized; href?: string }[];
  bookNow?: Localized;
  languageSwitcher?: { pl?: string; en?: string };
};

type FooterDoc = Record<string, Localized>;

type FormsDoc = {
  bookingModal?: Record<string, Localized>;
  contactForm?: Record<string, Localized>;
};

type SiteSettingsDoc = {
  phone?: string;
  email?: string;
  address?: string;
  nip?: string;
  bankAccount?: string;
  facebook?: string;
  messenger?: string;
  instagram?: string;
  defaultSeo?: { title?: Localized; description?: Localized };
};

type TeacherDoc = {
  name?: string;
  credential?: Localized;
  bio?: Localized;
  image?: Img;
  videoUrl?: string;
};
type TestimonialDoc = { author?: string; role?: Localized; quote?: Localized; image?: Img };

// Shared shape of the five course documents (adultsPage, businessPage,
// childrenPage, mathsPage, universityPage) — see `coursePage()` in
// `src/sanity/schemaTypes/documents/coursePage.ts`.
type CoursePageDoc = {
  hero?: {
    headline?: { text?: Localized; italic?: boolean }[];
    subtitle?: Localized;
    cta?: Localized;
    illustrationAlt?: Localized;
  };
  testimonial?: {
    quote?: Localized;
    author?: string;
    role?: Localized;
    image?: Img;
    imageAlt?: Localized;
    imageKind?: string;
  };
  help?: { heading?: Localized; items?: Localized[] };
  seo?: { title?: Localized; description?: Localized };
};

type FaqPageDoc = {
  label?: Localized;
  heading?: Localized;
  items?: { question?: Localized; answer?: Localized }[];
  seo?: { title?: Localized; description?: Localized };
};

type Badge = Dictionary["trustBar"]["badges"][number];
type CourseDict = Dictionary["adults"];

/* The width requested from the Sanity CDN for a course page's pull-quote
   portrait or company logo. The rendered box differs by viewport (see
   `CourseTestimonial.tsx`); these are roughly 2x the largest rendered size,
   as with the homepage's teacher/testimonial images above. */
const COURSE_TESTIMONIAL_PHOTO_WIDTH = 900;
const COURSE_TESTIMONIAL_LOGO_WIDTH = 1200;

function mapCoursePage(
  doc: CoursePageDoc | null | undefined,
  locale: Locale,
  fb: CourseDict
): CourseDict {
  const imageKind = s(doc?.testimonial?.imageKind, fb.testimonial.imageKind ?? "");
  const width =
    imageKind === "logo" ? COURSE_TESTIMONIAL_LOGO_WIDTH : COURSE_TESTIMONIAL_PHOTO_WIDTH;

  return {
    meta: {
      title: t(doc?.seo?.title, locale, fb.meta.title),
      description: t(doc?.seo?.description, locale, fb.meta.description),
    },
    hero: {
      headline: list(doc?.hero?.headline, fb.hero.headline, (segment, f) => ({
        text: t(segment?.text, locale, f?.text ?? ""),
        italic: typeof segment?.italic === "boolean" ? segment.italic : f?.italic,
      })),
      subtitle: t(doc?.hero?.subtitle, locale, fb.hero.subtitle),
      cta: t(doc?.hero?.cta, locale, fb.hero.cta),
      illustrationAlt: t(doc?.hero?.illustrationAlt, locale, fb.hero.illustrationAlt),
    },
    testimonial: {
      quote: t(doc?.testimonial?.quote, locale, fb.testimonial.quote),
      author: personName(s(doc?.testimonial?.author, fb.testimonial.author), locale),
      role: t(doc?.testimonial?.role, locale, fb.testimonial.role),
      image: imageUrl(doc?.testimonial?.image, width) ?? fb.testimonial.image,
      imageAlt: t(doc?.testimonial?.imageAlt, locale, fb.testimonial.imageAlt),
      imageKind,
    },
    help: {
      heading: t(doc?.help?.heading, locale, fb.help.heading),
      items: list(doc?.help?.items, fb.help.items, (item, f) => t(item, locale, f ?? "")),
    },
  };
}

/* The width requested from the Sanity CDN. The rendered box is fixed in CSS
   (`size-28 md:size-32` / `size-20 md:size-24`), so this only controls source
   resolution — roughly 2x the largest rendered size, as before. */
const TEACHER_IMAGE_WIDTH = 256;
const TESTIMONIAL_IMAGE_WIDTH = 192;
/* The About photo spans half the page on desktop and the full width on
   phones, so it needs a much larger source than the portraits above. */
const ABOUT_IMAGE_WIDTH = 1600;

/* ── main ── */

export async function getContent(locale: Locale): Promise<Dictionary> {
  const fb = await getDictionary(locale);

  const [
    home,
    head,
    foot,
    forms,
    settings,
    teachers,
    testimonials,
    adultsDoc,
    businessDoc,
    childrenDoc,
    mathsDoc,
    universityDoc,
    faqDoc,
  ] = await Promise.all([
    sanityFetch<HomepageDoc>({ query: homepageQuery, tags: ["homepage"] }),
    sanityFetch<HeaderDoc>({ query: headerQuery, tags: ["header"] }),
    sanityFetch<FooterDoc>({ query: footerQuery, tags: ["footer"] }),
    sanityFetch<FormsDoc>({ query: formsAndBookingQuery, tags: ["formsAndBooking"] }),
    sanityFetch<SiteSettingsDoc>({ query: siteSettingsQuery, tags: ["siteSettings"] }),
    sanityFetch<TeacherDoc[]>({ query: teachersQuery, tags: ["teacher"] }),
    sanityFetch<TestimonialDoc[]>({ query: testimonialsQuery, tags: ["testimonial"] }),
    sanityFetch<CoursePageDoc>({ query: adultsPageQuery, tags: ["adultsPage"] }),
    sanityFetch<CoursePageDoc>({ query: businessPageQuery, tags: ["businessPage"] }),
    sanityFetch<CoursePageDoc>({ query: childrenPageQuery, tags: ["childrenPage"] }),
    sanityFetch<CoursePageDoc>({ query: mathsPageQuery, tags: ["mathsPage"] }),
    sanityFetch<CoursePageDoc>({ query: universityPageQuery, tags: ["universityPage"] }),
    sanityFetch<FaqPageDoc>({ query: faqPageQuery, tags: ["faqPage"] }),
  ]);

  const hero = home?.hero;
  const about = home?.about;
  const aboutHotspot = (about?.image as { hotspot?: { x?: number; y?: number } } | null | undefined)?.hotspot;
  const pricing = home?.pricing;
  const booking = forms?.bookingModal;
  const contact = forms?.contactForm;
  const seo = settings?.defaultSeo;

  return {
    ...fb,

    header: {
      coursesLabel: t(head?.coursesLabel, locale, fb.header.coursesLabel),
      courseLinks: list(head?.courseLinks, fb.header.courseLinks, (link, f) => ({
        label: t(link?.label, locale, f?.label ?? ""),
        href: s(link?.href, f?.href ?? ""),
      })),
      navLinks: list(head?.navLinks, fb.header.navLinks, (link, f) => ({
        label: t(link?.label, locale, f?.label ?? ""),
        href: s(link?.href, f?.href ?? ""),
      })),
      bookNow: t(head?.bookNow, locale, fb.header.bookNow),
      // Interface text with no Sanity field.
      toggleMenu: fb.header.toggleMenu,
    },

    hero: {
      headlineLine1: t(hero?.headlineLine1, locale, fb.hero.headlineLine1),
      headlineItalic: t(hero?.headlineItalic, locale, fb.hero.headlineItalic),
      headlineBold: t(hero?.headlineBold, locale, fb.hero.headlineBold),
      // Layout flag, not copy: no Sanity field.
      italicLast: fb.hero.italicLast,
      subtitle: t(hero?.subtitle, locale, fb.hero.subtitle),
      ctaPrimary: t(hero?.ctaPrimary, locale, fb.hero.ctaPrimary),
      ctaPrimaryShort: t(hero?.ctaPrimaryShort, locale, fb.hero.ctaPrimaryShort),
      // No Sanity field: the artwork is chosen per locale in the dictionary.
      illustration: fb.hero.illustration,
    },

    // The two badges have different shapes in `en.json` (one has a link, the
    // other a description); each keeps the shape of its fallback.
    trustBar: {
      // Accessible names with no Sanity field.
      bbcLogoAlt: fb.trustBar.bbcLogoAlt,
      cambridgeLogoAlt: fb.trustBar.cambridgeLogoAlt,
      audioTitle: fb.trustBar.audioTitle,
      badges: list(home?.trustBar?.badges, fb.trustBar.badges, (badge, f): Badge => {
        const heading = t(badge?.heading, locale, f?.heading ?? "");
        if (f?.cta !== undefined) return { heading, cta: t(badge?.cta, locale, f.cta) };
        return {
          heading,
          description: t(badge?.description, locale, f?.description ?? ""),
        };
      }),
    },

    about: {
      heading: t(about?.heading, locale, fb.about.heading),
      body: t(about?.body, locale, fb.about.body),
      cta: t(about?.cta, locale, fb.about.cta),
      image: imageUrl(about?.image, ABOUT_IMAGE_WIDTH) ?? fb.about.image,
      // The focal point picked in Sanity becomes the CSS crop; without one the
      // photo stays anchored to the top, as before.
      imagePosition: aboutHotspot
        ? `${Math.round((aboutHotspot.x ?? 0.5) * 100)}% ${Math.round((aboutHotspot.y ?? 0) * 100)}%`
        : fb.about.imagePosition,
      imageAlt: t(about?.imageAlt, locale, fb.about.imageAlt),
      videoUrl: s(about?.videoUrl, fb.about.videoUrl),
      closeVideo: fb.about.closeVideo,
    },

    whoWeTeach: {
      label: t(home?.whoWeTeach?.label, locale, fb.whoWeTeach.label),
      heading: t(home?.whoWeTeach?.heading, locale, fb.whoWeTeach.heading),
      categories: list(
        home?.whoWeTeach?.categories,
        fb.whoWeTeach.categories,
        (category, f) => ({
          name: t(category?.name, locale, f?.name ?? ""),
          href: s(category?.href, f?.href ?? ""),
          description: t(category?.description, locale, f?.description ?? ""),
        })
      ),
    },

    teachers: {
      label: t(home?.teachersSection?.label, locale, fb.teachers.label),
      heading: t(home?.teachersSection?.heading, locale, fb.teachers.heading),
      watchIntro: fb.teachers.watchIntro,
      closeVideo: fb.teachers.closeVideo,
      list: list(teachers, fb.teachers.list, (teacher, f) => ({
        name: personName(s(teacher?.name, f?.name ?? ""), locale),
        credential: t(teacher?.credential, locale, f?.credential ?? ""),
        bio: t(teacher?.bio, locale, f?.bio ?? ""),
        image:
          imageUrl(teacher?.image, TEACHER_IMAGE_WIDTH) ?? f?.image ?? "",
        videoUrl: s(teacher?.videoUrl, f?.videoUrl ?? ""),
      })),
    },

    testimonials: {
      label: t(home?.testimonialsSection?.label, locale, fb.testimonials.label),
      heading: t(home?.testimonialsSection?.heading, locale, fb.testimonials.heading),
      list: list(testimonials, fb.testimonials.list, (testimonial, f) => ({
        quote: t(testimonial?.quote, locale, f?.quote ?? ""),
        author: personName(s(testimonial?.author, f?.author ?? ""), locale),
        role: t(testimonial?.role, locale, f?.role ?? ""),
        image:
          imageUrl(testimonial?.image, TESTIMONIAL_IMAGE_WIDTH) ?? f?.image ?? "",
      })),
    },

    pricing: {
      label: t(pricing?.label, locale, fb.pricing.label),
      heading: t(pricing?.heading, locale, fb.pricing.heading),
      freePrice: t(pricing?.freePrice, locale, fb.pricing.freePrice),
      freeDesc: t(pricing?.freeDesc, locale, fb.pricing.freeDesc),
      freeCta: t(pricing?.freeCta, locale, fb.pricing.freeCta),
      price: t(pricing?.price, locale, fb.pricing.price),
      priceDesc: t(pricing?.priceDesc, locale, fb.pricing.priceDesc),
    },

    booking: {
      label: t(booking?.label, locale, fb.booking.label),
      heading: t(booking?.heading, locale, fb.booking.heading),
      body: t(booking?.body, locale, fb.booking.body),
      locationNote: t(booking?.locationNote, locale, fb.booking.locationNote),
      namePlaceholder: t(booking?.namePlaceholder, locale, fb.booking.namePlaceholder),
      emailPlaceholder: t(booking?.emailPlaceholder, locale, fb.booking.emailPlaceholder),
      phonePlaceholder: t(booking?.phonePlaceholder, locale, fb.booking.phonePlaceholder),
      inPerson: t(booking?.inPerson, locale, fb.booking.inPerson),
      online: t(booking?.online, locale, fb.booking.online),
      messagePlaceholder: t(booking?.messagePlaceholder, locale, fb.booking.messagePlaceholder),
      submitCta: t(booking?.submitCta, locale, fb.booking.submitCta),
      modalHeading: t(booking?.modalHeading, locale, fb.booking.modalHeading),
    },

    contactForm: {
      heading: t(contact?.heading, locale, fb.contactForm.heading),
      namePlaceholder: t(contact?.namePlaceholder, locale, fb.contactForm.namePlaceholder),
      emailPlaceholder: t(contact?.emailPlaceholder, locale, fb.contactForm.emailPlaceholder),
      phonePlaceholder: t(contact?.phonePlaceholder, locale, fb.contactForm.phonePlaceholder),
      messagePlaceholder: t(contact?.messagePlaceholder, locale, fb.contactForm.messagePlaceholder),
      submitCta: t(contact?.submitCta, locale, fb.contactForm.submitCta),
      sendingCta: t(contact?.sendingCta, locale, fb.contactForm.sendingCta),
      successMessage: t(contact?.successMessage, locale, fb.contactForm.successMessage),
      errorMessage: t(contact?.errorMessage, locale, fb.contactForm.errorMessage),
      phoneLabel: fb.contactForm.phoneLabel,
      emailLabel: fb.contactForm.emailLabel,
    },

    map: {
      label: t(home?.mapSection?.label, locale, fb.map.label),
      heading: t(home?.mapSection?.heading, locale, fb.map.heading),
      description: t(home?.mapSection?.description, locale, fb.map.description),
      mapTitle: fb.map.mapTitle,
    },

    // The school's own contact details — one source for the footer, the icon
    // row beside the contact form and the JSON-LD in `[lang]/layout.tsx`.
    // Untranslated by nature: addresses, numbers and profile URLs.
    site: {
      phone: s(settings?.phone, fb.site.phone),
      email: s(settings?.email, fb.site.email),
      address: s(settings?.address, fb.site.address),
      nip: s(settings?.nip, fb.site.nip),
      bankAccount: s(settings?.bankAccount, fb.site.bankAccount),
      facebook: s(settings?.facebook, fb.site.facebook),
      messenger: s(settings?.messenger, fb.site.messenger),
      instagram: s(settings?.instagram, fb.site.instagram),
    },

    // Column headings only — the values themselves live in `site` above.
    footer: {
      phoneLabel: t(foot?.phoneLabel, locale, fb.footer.phoneLabel),
      emailLabel: t(foot?.emailLabel, locale, fb.footer.emailLabel),
      socialLabel: t(foot?.socialLabel, locale, fb.footer.socialLabel),
      visitLabel: t(foot?.visitLabel, locale, fb.footer.visitLabel),
      nipLabel: t(foot?.nipLabel, locale, fb.footer.nipLabel),
      bankLabel: t(foot?.bankLabel, locale, fb.footer.bankLabel),
      designedIn: t(foot?.designedIn, locale, fb.footer.designedIn),
      city: fb.footer.city,
    },

    meta: {
      title: t(seo?.title, locale, fb.meta.title),
      description: t(seo?.description, locale, fb.meta.description),
    },

    adults: mapCoursePage(adultsDoc, locale, fb.adults),
    business: mapCoursePage(businessDoc, locale, fb.business),
    children: mapCoursePage(childrenDoc, locale, fb.children),
    maths: mapCoursePage(mathsDoc, locale, fb.maths),
    university: mapCoursePage(universityDoc, locale, fb.university),

    faq: {
      label: t(faqDoc?.label, locale, fb.faq.label),
      heading: t(faqDoc?.heading, locale, fb.faq.heading),
      meta: {
        title: t(faqDoc?.seo?.title, locale, fb.faq.meta.title),
        description: t(faqDoc?.seo?.description, locale, fb.faq.meta.description),
      },
      items: list(faqDoc?.items, fb.faq.items, (item, f) => ({
        question: t(item?.question, locale, f?.question ?? ""),
        answer: t(item?.answer, locale, f?.answer ?? ""),
      })),
    },
  };
}
