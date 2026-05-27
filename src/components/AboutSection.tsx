const AboutSection = () => {
  return (
    <section id="about" className="relative py-32 md:py-40 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-[200px_1fr] gap-12 md:gap-20">
          <div>
            <p className="font-sans-ui text-xs tracking-[0.25em] uppercase text-primary sticky top-32">
              About the Show
            </p>
          </div>
          <div className="space-y-8">
            <p className="font-body text-2xl md:text-3xl lg:text-4xl text-foreground leading-relaxed font-light">
              <span className="italic text-primary">The Parlour</span> is a narrative podcast that investigates how Canada came to be – not just borders and policies, but our mindset, identity, and the industries that shaped the country.
            </p>
            <p className="font-body text-lg md:text-xl text-foreground/60 leading-relaxed max-w-3xl">
              By examining our past, questioning inherited narratives, and imagining a bold future, we explore who has been included, who has been left out, and what it would take to build a more ambitious, equitable, and sustainable country.
            </p>
            <div className="pt-8 border-t border-border">
              <p className="font-display text-xl md:text-2xl italic text-foreground/80 leading-relaxed">
                In The Parlour, we ask: how do we reimagine and rebuild Canada for what's coming next?
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
