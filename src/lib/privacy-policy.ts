import type { Locale } from "@/dictionaries";

/**
 * Privacy and cookie policy, Polish and English — Anthony's text (document
 * "NCT — Privacy and cookie policy — PL + EN", 2026-12-13, map paragraph 2026-12-14), word for word.
 * Kept in code rather than Sanity, like the cookie banner: it is legal text he
 * signs off, not marketing copy. Change it here, in both languages at once.
 *
 * Rendered by app/[lang]/privacy-policy; e-mail addresses and web addresses in
 * the paragraphs become links there.
 */
export interface PolicyDoc {
  title: string;
  sections: { heading: string; paragraphs: string[] }[];
}

/**
 * "Last updated" under the title, in both languages — the date the current
 * text went live (Anthony 2026-12-14). Change it whenever the text changes.
 */
export const PRIVACY_UPDATED = "2026-12-15";

export const PRIVACY_UPDATED_LABEL: Record<Locale, string> = {
  pl: "Ostatnia aktualizacja",
  en: "Last updated",
};

/** Same slug in both languages, like the course pages ("/business", "/en/business"). */
export const PRIVACY_PATH = "/privacy-policy";

/**
 * Where the policy lives for a page in `lang`: the unprefixed address for
 * Polish (proxy.ts sends it on to /en while the Polish version is off), /en for English.
 */
export const privacyHref = (lang: Locale) => (lang === "en" ? `/en${PRIVACY_PATH}` : PRIVACY_PATH);

/** The discreet link text used in the footer, cookie banner and next to the forms. */
export const PRIVACY_LINK_LABEL: Record<Locale, string> = {
  pl: "Polityka prywatności",
  en: "Privacy policy",
};

/** The note under the contact form, in place of the consent box; `link` is the linked words. */
export const FORM_PRIVACY_NOTE: Record<Locale, { before: string; link: string; after: string }> = {
  pl: {
    before: "Dane z formularza wykorzystamy, aby odpowiedzieć na Twoje zapytanie. Więcej w ",
    link: "polityce prywatności",
    after: ".",
  },
  en: {
    before: "We use the details you send to reply to your enquiry. See our ",
    link: "privacy policy",
    after: ".",
  },
};

export const PRIVACY_POLICY: Record<Locale, PolicyDoc> = {
  pl: {
    "title": "Polityka prywatności i plików cookies",
    "sections": [
      {
        "heading": "Administrator danych",
        "paragraphs": [
          "Administratorem Twoich danych osobowych jest Anthony Goltz (A Nice Cup of Tea). Możesz się z nim skontaktować pod adresem: ul. Słupecka 4/45, 02-309 Warszawa, Polska, lub mailowo: anthony@anicecupoftea.pl."
        ]
      },
      {
        "heading": "Twoje zapytania",
        "paragraphs": [
          "Kiedy się z nami kontaktujesz, wykorzystujemy podane przez Ciebie imię, dane kontaktowe i inne informacje, aby odpowiedzieć na Twoje zapytanie oraz, na Twoją prośbę, umówić lekcje lub konsultację. Zapytania dotyczące lekcji dla dzieci obsługujemy za pośrednictwem rodziców lub opiekunów.",
          "Przetwarzamy dane w celu podjęcia działań na Twoje żądanie przed zawarciem umowy (art. 6 ust. 1 lit. b RODO) lub, w stosownych przypadkach, na podstawie naszego prawnie uzasadnionego interesu, jakim jest obsługa korespondencji (art. 6 ust. 1 lit. f RODO). Podanie imienia i danych kontaktowych jest niezbędne, abyśmy mogli odpowiedzieć na Twoje zapytanie. Podanie dodatkowych informacji jest dobrowolne. Nie wysyłamy niezamówionych wiadomości promocyjnych.",
          "Jeżeli nie zostaniesz naszym klientem, usuniemy Twoje zapytanie po 12 miesiącach od ostatniego kontaktu, chyba że dłuższe przechowywanie danych jest konieczne ze względu na obowiązki prawne lub roszczenia. Jeżeli zostaniesz naszym klientem, przetwarzamy Twoje dane w celu prowadzenia lekcji oraz wypełnienia obowiązków umownych i prawnych (art. 6 ust. 1 lit. b i c RODO). Przechowujemy te informacje tak długo, jak jest to niezbędne do realizacji tych celów. Dane techniczne wykorzystujemy w zakresie niezbędnym do zapewnienia bezpieczeństwa strony, na podstawie naszego prawnie uzasadnionego interesu w tym zakresie."
        ]
      },
      {
        "heading": "Pliki cookies i reklamy",
        "paragraphs": [
          "Niezbędne pliki cookies i podobne technologie umożliwiają działanie strony oraz zapamiętanie Twoich ustawień prywatności. Opcjonalne technologie analityczne i marketingowe są wyłączone, dopóki nie wyrazisz zgody (art. 6 ust. 1 lit. a RODO). Korzystamy z Google Ads, aby mierzyć skuteczność naszych reklam, w tym wysłania formularza kontaktowego i kliknięcia linków kontaktowych.",
          "Możesz zaakceptować lub odrzucić opcjonalne pliki cookies oraz w dowolnym momencie zmienić swój wybór, korzystając z opcji „Ustawienia cookies” w stopce strony. Odrzucenie opcjonalnych plików cookies nie uniemożliwia kontaktu z nami. Informacje o tym, jak Google wykorzystuje dane: https://policies.google.com/technologies/partner-sites?hl=pl.",
          "Na naszej stronie znajduje się osadzona mapa Google, która ułatwia dotarcie do naszej siedziby. Mapa ładuje się dopiero po wyrażeniu odpowiedniej zgody w ustawieniach cookies. Po jej załadowaniu Google może otrzymać informacje techniczne, w tym Twój adres IP. Zobacz politykę prywatności Google: https://policies.google.com/privacy?hl=pl."
        ]
      },
      {
        "heading": "Komu udostępniamy Twoje dane",
        "paragraphs": [
          "Dostawcy usług hostingowych, informatycznych, poczty elektronicznej i usług reklamowych mogą otrzymywać dane niezbędne do świadczenia tych usług. Jeżeli dane osobowe są przekazywane poza Europejski Obszar Gospodarczy, wymagane jest zastosowanie odpowiednich zabezpieczeń przewidzianych w RODO."
        ]
      },
      {
        "heading": "Twoje prawa",
        "paragraphs": [
          "W przypadkach przewidzianych prawem masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, otrzymania kopii w formacie umożliwiającym przenoszenie danych lub ograniczenia ich przetwarzania. Możesz również w dowolnym momencie wycofać zgodę, co nie wpływa na zgodność z prawem wcześniejszego przetwarzania. Masz prawo wnieść sprzeciw wobec przetwarzania Twoich danych osobowych na podstawie naszego prawnie uzasadnionego interesu. Aby skorzystać ze swoich praw, napisz na adres anthony@anicecupoftea.pl. Możesz także wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (uodo.gov.pl)."
        ]
      }
    ]
  },
  en: {
    "title": "Privacy and cookie policy",
    "sections": [
      {
        "heading": "Who we are",
        "paragraphs": [
          "Anthony Goltz (A Nice Cup of Tea) is responsible for your personal data. You can contact him at ul. Słupecka 4/45, 02-309 Warsaw, Poland, or at anthony@anicecupoftea.pl."
        ]
      },
      {
        "heading": "Your enquiries",
        "paragraphs": [
          "When you contact us, we use the name, contact details and information you provide to answer your enquiry and, if requested, arrange lessons or a consultation. Enquiries about children’s lessons are handled through parents or guardians.",
          "We process enquiries to take steps at your request before entering into a contract (Article 6(1)(b) GDPR), or, where appropriate, under our legitimate interest in responding to correspondence (Article 6(1)(f)). Providing your name and contact details is necessary for us to respond to your enquiry. Additional information is optional. We do not send unsolicited promotional messages.",
          "If you do not become a customer, we delete your enquiry 12 months after our last contact, unless longer retention is necessary for legal obligations or claims. If you become a customer, we process your data to provide lessons and fulfil our contractual and legal obligations (Article 6(1)(b) and (c) GDPR). We retain this information for as long as necessary for those purposes. We use technical data as necessary to keep the website secure, based on our legitimate interest in website security."
        ]
      },
      {
        "heading": "Cookies and advertising",
        "paragraphs": [
          "Essential cookies and similar technologies enable the website to function and remember your privacy choices. Optional analytics and marketing technologies are disabled unless you consent (Article 6(1)(a) GDPR). We use Google Ads to measure the effectiveness of our advertising, including contact-form submissions and clicks on contact links.",
          "You can accept or reject optional cookies, or change your choices at any time using the cookie settings in the footer. Rejecting optional cookies does not prevent you from contacting us. See how Google uses data: https://policies.google.com/technologies/partner-sites?hl=en.",
          "Our website includes an embedded Google map to help you locate our premises. The map loads only after you give the relevant consent through our cookie settings. When it loads, Google may receive technical information, including your IP address. See Google's privacy policy: https://policies.google.com/privacy."
        ]
      },
      {
        "heading": "Who receives your data",
        "paragraphs": [
          "Our hosting, IT, email and advertising providers may receive data necessary to deliver their services. Where personal data is transferred outside the European Economic Area, applicable GDPR transfer safeguards are required."
        ]
      },
      {
        "heading": "Your rights",
        "paragraphs": [
          "Where applicable, you may access, correct, erase or obtain a copy of your data in a portable format, restrict its processing, and withdraw consent at any time without affecting the lawfulness of earlier processing. You have the right to object to the processing of your personal data based on our legitimate interests. Contact anthony@anicecupoftea.pl to exercise your rights. You may also complain to Poland’s Personal Data Protection Office (uodo.gov.pl)."
        ]
      }
    ]
  },
};
