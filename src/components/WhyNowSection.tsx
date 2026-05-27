import parlourBg from "@/assets/parlour-bg.jpg";

const WhyNowSection = () => {
  return (
    <section id="why-now" className="relative min-h-[80vh] flex items-center overflow-hidden">
      <img
        src={parlourBg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-mahogany-deep/60" />

      <div className="relative w-full px-6 py-32 md:py-40">
        <div className="max-w-3xl ml-6 md:ml-16 lg:ml-24 space-y-8">
          <p className="font-body text-xl md:text-2xl lg:text-3xl text-cream leading-relaxed font-light">
            Canada is at a crossroads as we face geopolitical volatility, social tensions and increasing climate risk. The Parlour enters that tension. Not to tear anything down, but to build civic curiosity and deepen public understanding with voices that are critical, layered, and&nbsp;<em className="italic">honest.</em>
          </p>
          <p className="font-body text-lg md:text-xl text-cream/70 leading-relaxed">
            This isn't a nostalgia project. At what feels like a critical moment in history, it's an opportunity to share ideas about how Canada can live into its potential as a socially just, global economic&nbsp;<em className="italic">powerhouse.</em>
          </p>
        </div>

        <div className="absolute bottom-16 right-8 md:right-16 lg:right-24">
          <a
            href="#"
            className="inline-flex items-center gap-2 font-sans-ui text-xs tracking-[0.25em] uppercase text-cream/80 hover:text-cream transition-colors duration-300"
          >
            ↳ Join the Waitlist
          </a>
          <div className="mt-2 w-full h-px bg-cream/40" />
        </div>
      </div>
    </section>
  );
};

export default WhyNowSection;
