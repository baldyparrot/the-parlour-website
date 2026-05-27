const themes = [
  { text: "National identity" },
  { text: "Economic ambition", accent: "& why Canada plays small" },
  { text: "Climate futures", accent: "& what leadership looks like" },
  { text: "Historical erasure", accent: "& revisionist narratives" },
  { text: "Geopolitics", accent: "& global clean-tech competition" },
  { text: "From extraction", accent: "to regeneration" },
  { text: "Policy, power", accent: "& structural barriers" },
  { text: "The builders shaping", accent: "Canada's next chapter" },
];

const ThemesSection = () => {
  return (
    <section id="themes" className="py-32 md:py-40 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-[200px_1fr] gap-12 md:gap-20">
          <div>
            <p className="font-sans-ui text-xs tracking-[0.25em] uppercase text-primary sticky top-32">
              Themes We Explore
            </p>
          </div>
          <div className="space-y-4">
            {themes.map((theme, index) => (
              <p
                key={index}
                className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] leading-tight text-foreground/80 cursor-default transition-all duration-300 hover:italic hover:text-primary"
              >
                {theme.text}
                {theme.accent && (
                  <span className="font-light"> {theme.accent}</span>
                )}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ThemesSection;
