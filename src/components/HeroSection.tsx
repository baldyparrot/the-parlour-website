import heroImage from "@/assets/hero-parlour.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img
        src={heroImage}
        alt="A warm parlour with roaring fireplace and leather armchairs"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/20 to-background" />
      
      {/* Nav */}
      <nav className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-8 md:px-16 py-8">
        <span className="font-display text-lg tracking-widest text-foreground/90 uppercase">
          The Parlour
        </span>
        <div className="hidden md:flex items-center gap-10 font-sans-ui text-xs tracking-[0.2em] uppercase text-foreground/70">
          <a href="#about" className="hover:text-primary transition-colors">About</a>
          <a href="#why-now" className="hover:text-primary transition-colors">Why Now</a>
          <a href="#themes" className="hover:text-primary transition-colors">Themes</a>
          <a href="#hosts" className="hover:text-primary transition-colors">Hosts</a>
          <a href="#guests" className="hover:text-primary transition-colors">Guests</a>
        </div>
      </nav>

      {/* Hero content */}
      <div className="relative z-10 text-center px-6 max-w-4xl animate-fade-up">
        <p className="font-sans-ui text-xs tracking-[0.3em] uppercase text-primary mb-8">
          A Narrative Podcast
        </p>
        <h1 className="font-display text-6xl md:text-8xl lg:text-9xl font-normal italic text-foreground mb-8">
          The Parlour
        </h1>
        <p className="font-body text-xl md:text-2xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
          Investigating how Canada came to be — and imagining what it could become.
        </p>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 animate-fade-in" style={{ animationDelay: "1s" }}>
        <span className="font-sans-ui text-[10px] tracking-[0.3em] uppercase text-foreground/40">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-primary/50 to-transparent" />
      </div>
    </section>
  );
};

export default HeroSection;
