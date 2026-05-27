import guestDrinksImg from "@/assets/guest-drinks.png";

const GuestsSection = () => {
  return (
    <section id="guests" className="py-32 md:py-40 px-6 bg-mahogany-deep">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div className="space-y-8">
            <p className="font-sans-ui text-xs tracking-[0.25em] uppercase text-primary">
              Be a Guest
            </p>
            <h2 className="font-heading text-4xl md:text-5xl text-cream leading-tight">
              Pull up a chair. <br />
              <em className="italic">Join the conversation.</em>
            </h2>
            <p className="font-body text-lg md:text-xl text-cream/70 leading-relaxed">
              We want thinkers, builders, and critics who have something real to say about Canada — its past, its contradictions, and its potential.
            </p>
            <p className="font-body text-base text-cream/50 leading-relaxed">
              We're not looking for talking points. We want the conversation you'd have after the panel ends. Episodes run 30–45 minutes, recorded remotely or in-person.
            </p>
            <div className="pt-4">
              <a
                href="mailto:hello@theparlour.ca"
                className="inline-flex items-center gap-2 font-sans-ui text-xs tracking-[0.25em] uppercase text-cream border-b border-cream/40 pb-2 hover:border-primary hover:text-primary transition-colors duration-300"
              >
                ↳ Be Our Guest
              </a>
            </div>
          </div>
          <div className="relative">
            <img
              src={guestDrinksImg}
              alt="Cocktail glasses on a marble table in a warm parlour setting"
              loading="lazy"
              width={896}
              height={1120}
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default GuestsSection;
