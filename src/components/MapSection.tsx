import SectionLabel from "./SectionLabel";
import MapEmbed from "./MapEmbed";

interface MapDict {
  label: string;
  heading: string;
  description: string;
  mapTitle: string;
}

export default function MapSection({ dict }: { dict: MapDict }) {
  return (
    <section className="flex flex-col gap-6 md:gap-8 py-10 md:py-20 px-5 md:px-16 w-full">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <SectionLabel title={dict.heading} />
        <p className="font-fraunces font-light text-base md:text-lg text-main/70 max-w-[480px]">
          {dict.description.split("\n").map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </p>
      </div>

      <div className="w-full aspect-[16/9] md:aspect-[21/9] rounded-bl-[25px] rounded-tr-[25px] overflow-hidden border-2 border-main">
        <MapEmbed title={dict.mapTitle} />
      </div>
    </section>
  );
}
