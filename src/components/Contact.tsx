import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Instagram, Facebook, Twitter } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (signatureRef.current) {
      gsap.from(signatureRef.current, {
        scrollTrigger: {
          trigger: signatureRef.current,
          start: 'top bottom-=100',
          end: 'top center',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        scale: 0.8,
        rotation: -5,
        duration: 1.2,
        ease: 'elastic.out(1, 0.5)',
      });
    }
  }, []);

  return (
    <section ref={sectionRef} className="py-24 px-6 bg-gradient-to-br from-secondary via-background to-accent relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-32 h-32 border-8 border-primary rounded-full animate-pulse" />
        <div className="absolute bottom-40 right-40 w-48 h-48 border-8 border-coral rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl md:text-6xl font-display font-bold text-gradient-gold">
              Get in Touch
            </h2>
            <div className="h-1 w-24 mx-auto bg-gradient-to-r from-primary via-coral to-accent rounded-full" />
            <p className="text-xl text-foreground/80 font-body italic max-w-2xl mx-auto">
              Commission a custom piece or inquire about available artworks
            </p>
          </div>

          {/* Contact Card */}
          <div className="border-ornate rounded-lg p-8 md:p-12 bg-card/80 backdrop-blur-sm glow-gold-strong">
            <div className="space-y-8">
              {/* Email */}
              <div className="flex items-center justify-center gap-4 group cursor-pointer hover-elegant">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-coral flex items-center justify-center">
                  <Mail className="w-7 h-7 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="text-sm text-muted-foreground font-body">Email</p>
                  <a href="mailto:hello@siyaart.com" className="text-xl font-display text-foreground hover:text-primary transition-colors">
                    hello@siyaart.com
                  </a>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-primary to-transparent" />

              {/* Social Media */}
              <div>
                <p className="text-lg font-display font-semibold text-foreground mb-6">
                  Follow the Journey
                </p>
                <div className="flex items-center justify-center gap-6">
                  <a
                    href="#"
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-coral flex items-center justify-center hover:scale-110 hover:glow-gold transition-all duration-300"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-6 h-6 text-primary-foreground" />
                  </a>
                  <a
                    href="#"
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-secondary flex items-center justify-center hover:scale-110 hover:glow-gold transition-all duration-300"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-6 h-6 text-accent-foreground" />
                  </a>
                  <a
                    href="#"
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-coral to-primary flex items-center justify-center hover:scale-110 hover:glow-gold transition-all duration-300"
                    aria-label="Twitter"
                  >
                    <Twitter className="w-6 h-6 text-coral-foreground" />
                  </a>
                </div>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-primary to-transparent" />

              {/* Signature */}
              <div ref={signatureRef} className="pt-4">
                <div className="inline-block">
                  <p className="font-royal text-5xl text-primary mb-2 animate-shimmer bg-gradient-to-r from-primary via-primary-glow to-primary bg-[length:200%_100%] bg-clip-text text-transparent">
                    Siya
                  </p>
                  <div className="h-0.5 w-full bg-gradient-to-r from-primary to-coral" />
                </div>
                <p className="text-sm text-muted-foreground font-body mt-4">
                  Preserving heritage, one brushstroke at a time
                </p>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <p className="text-sm text-muted-foreground font-body pt-8">
            © 2025 Siya Art. All artworks are original and handcrafted with love.
          </p>
        </div>
      </div>
    </section>
  );
};
