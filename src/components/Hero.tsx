import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import heroImage from '@/assets/lotus-hero.jpg';

export const Hero = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    
    tl.from(titleRef.current, {
      opacity: 0,
      y: 60,
      duration: 1.2,
      delay: 0.3,
    })
    .from(subtitleRef.current, {
      opacity: 0,
      y: 40,
      duration: 1,
    }, '-=0.6');
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-secondary via-background to-accent">
      {/* Background image overlay */}
      <div 
        className="absolute inset-0 opacity-10 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Decorative golden corners */}
      <div className="absolute top-8 left-8 w-32 h-32 border-t-4 border-l-4 border-primary opacity-60" />
      <div className="absolute top-8 right-8 w-32 h-32 border-t-4 border-r-4 border-primary opacity-60" />
      <div className="absolute bottom-8 left-8 w-32 h-32 border-b-4 border-l-4 border-primary opacity-60" />
      <div className="absolute bottom-8 right-8 w-32 h-32 border-b-4 border-r-4 border-primary opacity-60" />

      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center z-10">
        {/* Left: Text Content */}
        <div className="text-center md:text-left space-y-6">
          <h1 
            ref={titleRef}
            className="text-6xl md:text-7xl lg:text-8xl font-display font-bold text-gradient-gold leading-tight"
          >
            Siya Art
          </h1>
          <p 
            ref={subtitleRef}
            className="text-2xl md:text-3xl text-foreground/80 font-body italic"
          >
            Traditional Handcrafted Artworks
          </p>
          <div className="h-1 w-32 mx-auto md:mx-0 bg-gradient-to-r from-primary via-coral to-accent rounded-full" />
          <p className="text-lg text-muted-foreground max-w-lg mx-auto md:mx-0 leading-relaxed">
            Discover the timeless beauty of traditional Indian art. Each piece is meticulously handcrafted, 
            celebrating lotus blooms, cultural motifs, and sacred geometry.
          </p>
        </div>

        {/* Right: Video (replaces static Siya image) */}
        <div className="h-[500px] w-full flex items-center justify-center">
          <div className="w-full max-w-md md:max-w-none p-4">
            <div className="bg-card border-ornate rounded-lg overflow-hidden shadow-xl flex items-center justify-center h-[420px]">
              <video
                src="/vid.mp4"
                poster={heroImage}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  // fallback to hero image if video fails
                  const el = e.currentTarget as HTMLVideoElement;
                  // hide video element and replace with background image via parent style
                  el.style.display = 'none';
                  const parent = el.parentElement;
                  if (parent) {
                    parent.style.backgroundImage = `url(${heroImage})`;
                    parent.style.backgroundSize = 'cover';
                    parent.style.backgroundPosition = 'center';
                  }
                }}
              >
                {/* Fallback text for very old browsers */}
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-float">
        <div className="w-6 h-10 border-2 border-primary rounded-full flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};
