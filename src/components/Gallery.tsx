import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { supabase } from '@/integrations/supabase/client';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import { UploadArtwork } from './UploadArtwork';
import { ArtworkViewer } from './ArtworkViewer';
import { User, Session } from '@supabase/supabase-js';

gsap.registerPlugin(ScrollTrigger);

interface Artwork {
  id: string;
  image_url: string;
  title: string;
  description: string;
  user_id: string;
}

interface GalleryProps {
  onArtworkClick: (artwork: Artwork) => void;
}

export const Gallery = ({ onArtworkClick }: GalleryProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // generate local artworks from public folder (1.jpeg .. 17.jpeg)
  const buildLocalArtworks = (): Artwork[] => {
    const local: Artwork[] = [];
    for (let i = 1; i <= 17; i++) {
      local.push({
        id: `local-${i}`,
        image_url: `/${i}.jpeg`, // public folder root: /1.jpeg, /2.jpeg, ...
        title: `Traditional Artwork ${i}`,
        description: `Beautiful handcrafted piece #${i}`,
        user_id: 'local',
      });
    }
    return local;
  };

  const fetchArtworks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('artworks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching artworks:', error);
      // fallback to local images on error
      setArtworks(buildLocalArtworks());
      setLoading(false);
      return;
    }

    const rows = data || [];

    if (rows.length === 0) {
      setArtworks(buildLocalArtworks());
      setLoading(false);
      return;
    }

    // Resolve image_url for each row:
    const resolved = rows.map((row: any) => {
      let img = row.image_url ?? '';

      // if it's already a full http url, use it
      if (/^https?:\/\//i.test(img) || img.startsWith('/')) {
        return { ...row, image_url: img };
      }

      // Otherwise assume it's a storage path stored in image_url; derive public url
      try {
        const { data: pub } = supabase.storage.from('artworks').getPublicUrl(img);
        const publicUrl = pub?.publicUrl ?? img;
        return { ...row, image_url: publicUrl };
      } catch {
        return { ...row, image_url: img };
      }
    }) as Artwork[];

    setArtworks(resolved);
    setLoading(false);
  };

  useEffect(() => {
    fetchArtworks();
  }, []);

  useEffect(() => {
    // ensure cardsRef matches current artworks length
    cardsRef.current = cardsRef.current.slice(0, artworks.length);

    // collect only existing DOM nodes
    const cardEls = cardsRef.current.filter(Boolean) as HTMLDivElement[];

    if (cardEls.length === 0) return;

    // kill existing ScrollTriggers for this section to avoid duplicates
    ScrollTrigger.getAll().forEach((st) => {
      if (st.trigger && sectionRef.current && sectionRef.current.contains(st.trigger as Element)) {
        st.kill();
      }
    });

    // animate cards with stagger tied to the section scroll
    gsap.fromTo(
      cardEls,
      { opacity: 0, y: 80, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top center+=100',
          end: 'bottom center',
          scrub: false,
          toggleActions: 'play none none reverse',
        },
      }
    );
  }, [artworks]);

  // final tiny SVG fallback
  const PLACEHOLDER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 24 24" fill="none" stroke="%23cbd5e1" stroke-width="1.5"><rect width="24" height="24" rx="2" ry="2" fill="%23f8fafc"/><path d="M3 3l18 18" stroke="%23e2e8f0"/></svg>'
  )}`;

  // helper to compute alternate candidate srcs for a given artwork image_url
  const buildCandidates = (src: string) => {
    const candidates: string[] = [];
    // raw original
    candidates.push(src);

    // try different extensions based on base name
    const base = src.replace(/\.(jpe?g|png|webp)$/i, '');
    const exts = ['jpeg', 'jpg', 'png', 'webp'];
    for (const e of exts) {
      candidates.push(`${base}.${e}`);
    }

    // also try under /images/ subfolder (common)
    const nameOnly = base.replace(/^\/+/, '').split('/').pop() ?? base;
    for (const e of exts) {
      candidates.push(`/images/${nameOnly}.${e}`);
    }

    // dedupe while preserving order
    return Array.from(new Set(candidates));
  };

  useEffect(() => {
    // close modal on Escape
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArtwork(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section ref={sectionRef} className="py-16 px-4 sm:px-6 lg:px-8 bg-background relative overflow-hidden">
      {/* Decorative background patterns */}
      <div className="absolute top-20 right-20 w-64 h-64 border-4 border-primary/10 rounded-full animate-rotate-slow" />
      <div className="absolute bottom-40 left-20 w-48 h-48 border-4 border-accent/10 rounded-full animate-rotate-slow" />

      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12 sm:mb-16 space-y-4 px-2">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-gradient-gold">
            Gallery
          </h2>
          <div className="h-1 w-24 mx-auto bg-gradient-to-r from-primary via-coral to-accent rounded-full" />
          <p className="text-lg sm:text-xl text-muted-foreground font-body italic max-w-2xl mx-auto">
            A curated collection of handcrafted traditional artworks celebrating Indian heritage
          </p>

          {user && (
            <div className="mt-6">
              <Button
                variant="luxury"
                size="lg"
                onClick={() => setShowUpload(true)}
                className="inline-flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                Upload New Artwork
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground font-body">Loading artworks...</p>
          </div>
        ) : artworks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground font-body">No artworks yet. Upload your first piece!</p>
          </div>
        ) : (
          // responsive grid: 1 col mobile, 2 on sm/md, 3 on lg+
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {artworks.map((artwork, index) => (
              <div
                key={artwork.id}
                ref={(el) => (cardsRef.current[index] = el)}
                className="group cursor-pointer"
                onClick={() => {
                  setSelectedArtwork(artwork);
                  onArtworkClick(artwork);
                }}
              >
                <div className="relative border-ornate rounded-lg overflow-hidden bg-card hover-elegant glow-gold">
                  {/* Keep a consistent square tile on larger screens but allow natural height on small screens */}
                  <div className="w-full aspect-square sm:aspect-square md:aspect-square overflow-hidden">
                    <img
                      src={artwork.image_url}
                      alt={artwork.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.dataset.candidates) {
                          // first time: build candidate list and store
                          const list = buildCandidates(artwork.image_url);
                          img.dataset.candidates = JSON.stringify(list);
                          img.dataset.attempt = '0';
                        }

                        const candidates: string[] = JSON.parse(img.dataset.candidates || '[]');
                        const attempt = Number(img.dataset.attempt ?? '0');

                        // if there is another candidate, try it
                        if (attempt + 1 < candidates.length) {
                          const next = candidates[attempt + 1];
                          img.dataset.attempt = String(attempt + 1);
                          // set a short timeout to give browser a chance to update src properly
                          setTimeout(() => {
                            img.src = next;
                          }, 50);
                        } else {
                          // all attempts exhausted -> use placeholder
                          img.dataset.attempt = String(attempt + 1);
                          img.onerror = null;
                          img.src = PLACEHOLDER_SVG;
                        }
                      }}
                    />
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-6 sm:pb-8">
                    <div className="text-center text-primary-foreground px-3">
                      <h3 className="text-lg sm:text-2xl font-display font-semibold mb-1">
                        {artwork.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-body px-2">
                        {artwork.description}
                      </p>
                    </div>
                  </div>

                  {/* Golden corners (unchanged) */}
                  <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                <div className="mt-3 text-center px-1">
                  <h3 className="text-base sm:text-lg font-display font-semibold text-foreground">
                    {artwork.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">
                    {artwork.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload button below gallery (always visible and mobile-friendly) */}
        <div className="mt-8 sm:mt-12 text-center px-2">
          <Button
            variant="luxury"
            size="md"
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Upload Artwork
          </Button>
        </div>
      </div>

      {showUpload && (
        <UploadArtwork
          onClose={() => setShowUpload(false)}
          onSuccess={fetchArtworks}
        />
      )}

      {/* Artwork viewer modal */}
      {selectedArtwork && (
        <ArtworkViewer
          artwork={selectedArtwork}
          onClose={() => setSelectedArtwork(null)}
        />
      )}
    </section>
  );
};

export type { Artwork };
