

const HostsSection = () => {
  return (
    <section id="hosts" className="py-32 md:py-40 px-6 bg-secondary">
      <div className="max-w-6xl mx-auto">
        <p className="font-sans-ui text-xs tracking-[0.25em] uppercase text-primary mb-20">
          Your Hosts
        </p>

        {/* Brady */}
        <div className="grid md:grid-cols-[2fr_3fr] gap-10 md:gap-16 mb-24">
          <div className="bg-mahogany/30 overflow-hidden min-h-[300px]">
            <div className="w-full h-full flex items-center justify-center font-display text-5xl text-primary/30">BP</div>
          </div>
          <div className="flex flex-col justify-center space-y-6">
            <h3 className="font-display text-3xl md:text-4xl text-foreground">
              Brady Paron
            </h3>
            <p className="font-body text-lg md:text-xl text-foreground/60 leading-relaxed">
              Brady has spent 15 years building things that matter, including global sustainability teams, climate and social impact partnerships, and carbon market strategies on both the buy and supply side of the carbon removal ecosystem.
            </p>
            <p className="font-body text-lg md:text-xl text-foreground/60 leading-relaxed">
              Today, as SVP of Carbon Market Partnerships at Mast Reforestation, he leads project origination and commercial partnerships in the rapidly evolving carbon markets.
            </p>
            <p className="font-display text-lg italic text-primary/80 pt-4 border-t border-border">
              He co-created The Parlour because he has a nagging question: why is Canada the way it is, and what is it going to take for us to build Canada for the future?
            </p>
          </div>
        </div>

        {/* Shavonne */}
        <div className="grid md:grid-cols-[2fr_3fr] gap-10 md:gap-16">
          <div className="bg-mahogany/30 overflow-hidden min-h-[300px]">
            <div className="w-full h-full flex items-center justify-center font-display text-5xl text-primary/30">SH</div>
          </div>
          <div className="flex flex-col justify-center space-y-6">
            <h3 className="font-display text-3xl md:text-4xl text-foreground">
              Shavonne Hasfal-McIntosh
            </h3>
            <p className="font-body text-lg md:text-xl text-foreground/60 leading-relaxed">
              Shavonne has spent her career asking one question: who gets to belong? As founder of SHM Consulting and a collaborator with Bloom, she works with organizations to build cultures that are inclusive, not just on paper.
            </p>
            <p className="font-body text-lg md:text-xl text-foreground/60 leading-relaxed">
              She has served on the boards of Invest Ottawa and the Forum for Women Entrepreneurs, and held senior DEI leadership roles at Shopify and Wealthsimple.
            </p>
            <p className="font-display text-lg italic text-primary/80 pt-4 border-t border-border">
              The daughter of immigrants, she co-created The Parlour because she believes you can't build a better Canada without first being honest about who built the current one.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HostsSection;
