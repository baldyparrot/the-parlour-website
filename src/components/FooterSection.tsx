const FooterSection = () => {
  return (
    <footer className="py-20 px-6 border-t border-border">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <span className="font-display text-2xl italic text-foreground/80">The Parlour</span>
          <p className="font-sans-ui text-xs tracking-widest uppercase text-muted-foreground mt-2">
            A Narrative Podcast About Canada
          </p>
        </div>
        <p className="font-sans-ui text-xs text-muted-foreground">
          © {new Date().getFullYear()} The Parlour. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default FooterSection;
