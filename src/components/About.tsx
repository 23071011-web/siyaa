import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      gsap.from(contentRef.current.children, {
        scrollTrigger: {
          trigger: contentRef.current,
          start: 'top bottom-=100',
          end: 'top center',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 60,
        stagger: 0.2,
        duration: 1,
        ease: 'power3.out',
      });
    }

    if (imageRef.current) {
      gsap.from(imageRef.current, {
        scrollTrigger: {
          trigger: imageRef.current,
          start: 'top bottom-=100',
          end: 'top center',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        scale: 0.9,
        duration: 1.2,
        ease: 'power3.out',
      });
    }
  }, []);

  return (
    <section ref={sectionRef} className="py-24 px-6 bg-parchment relative overflow-hidden">
      {/* Decorative floral corners - animated */}
      <div className="absolute top-0 left-0 w-48 h-48 opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path
            d="M 0,0 Q 25,0 50,25 Q 75,0 100,0 Q 100,25 75,50 Q 100,75 100,100 Q 75,100 50,75 Q 25,100 0,100 Q 0,75 25,50 Q 0,25 0,0 Z"
            fill="currentColor"
            className="animate-pulse"
          />
        </svg>
      </div>
      <div className="absolute bottom-0 right-0 w-48 h-48 opacity-20 rotate-180">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path
            d="M 0,0 Q 25,0 50,25 Q 75,0 100,0 Q 100,25 75,50 Q 100,75 100,100 Q 75,100 50,75 Q 25,100 0,100 Q 0,75 25,50 Q 0,25 0,0 Z"
            fill="currentColor"
            className="animate-pulse"
          />
        </svg>
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div ref={contentRef} className="space-y-6">
            <div>
              <h2 className="text-5xl md:text-6xl font-display font-bold text-gradient-gold mb-4">
                About the Artist
              </h2>
              <div className="h-1 w-24 bg-gradient-to-r from-primary via-coral to-accent rounded-full" />
            </div>

            <div className="space-y-4 text-foreground/80 font-body text-lg leading-relaxed">
              <p>
                Welcome to a world where traditional Indian artistry meets timeless elegance. 
                Each artwork is a labor of love, meticulously handcrafted to celebrate the rich 
                heritage of Indian miniature painting.
              </p>

              <p>
                Specializing in lotus motifs, floral patterns, and cultural symbols, these pieces 
                draw inspiration from the royal courts of Mughal and Rajasthani kingdoms. Every 
                stroke, every gold leaf application, is done with reverence to centuries-old techniques.
              </p>

              <p>
                The artworks blend sacred geometry with natural beauty, creating harmonious 
                compositions that speak to both tradition and contemporary aesthetic sensibilities.
              </p>

              <blockquote className="border-l-4 border-primary pl-6 py-4 italic text-foreground font-body">
                "Art is not what you see, but what you make others see. Through my hands, 
                I bring ancient traditions to life, one brushstroke at a time."
              </blockquote>
            </div>

            {/* Signature */}
            <div className="pt-4">
              <p className="font-royal text-3xl text-primary">Siya</p>
              <p className="text-sm text-muted-foreground font-body">Traditional Handcraft Artist</p>
            </div>
          </div>

          {/* Right: Decorative Element */}
          <div ref={imageRef} className="relative">
            <div className="border-ornate rounded-lg p-8 bg-card/50 backdrop-blur-sm glow-gold">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-coral flex items-center justify-center">
                    <svg className="w-8 h-8 text-primary-foreground" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-foreground">Traditional Techniques</h3>
                    <p className="text-sm text-muted-foreground font-body">Gold leaf & natural pigments</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-secondary flex items-center justify-center">
                    <svg className="w-8 h-8 text-accent-foreground" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-foreground">Cultural Heritage</h3>
                    <p className="text-sm text-muted-foreground font-body">Inspired by Mughal & Rajasthani art</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-coral to-primary flex items-center justify-center">
                    <svg className="w-8 h-8 text-coral-foreground" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-foreground">Premium Quality</h3>
                    <p className="text-sm text-muted-foreground font-body">Museum-grade handcrafted art</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
