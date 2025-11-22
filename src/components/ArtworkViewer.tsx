import { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { X } from 'lucide-react';

interface Artwork {
  id: string;
  image_url: string;
  title: string;
  description: string;
  user_id: string;
}

interface ArtworkViewerProps {
  artwork: Artwork | null;
  onClose: () => void;
}

function ArtworkPlane({ imageUrl }: { imageUrl: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const loaderRef = useRef(new THREE.TextureLoader());
  const currentTexRef = useRef<THREE.Texture | null>(null);

  // small inline SVG placeholder (data URI) used as final fallback
  const PLACEHOLDER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 24 24" fill="none" stroke="%23d1d5db" stroke-width="1.5"><rect width="24" height="24" rx="2" ry="2" fill="%23f8fafc"/><path d="M3 3l18 18" stroke="%23e5e7eb"/></svg>'
  )}`;

  useEffect(() => {
    const loader = loaderRef.current;
    let mounted = true;

    // start with placeholder texture
    const placeholder = loader.load(PLACEHOLDER_SVG);
    currentTexRef.current = placeholder;
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.map = placeholder;
      mat.needsUpdate = true;
    }

    // load the actual image
    const tex = loader.load(
      imageUrl,
      (t) => {
        if (!mounted) return;
        // dispose previous texture
        if (currentTexRef.current && currentTexRef.current !== t) {
          try {
            currentTexRef.current.dispose();
          } catch {}
        }
        currentTexRef.current = t;
        if (meshRef.current) {
          const mat = meshRef.current.material as THREE.MeshStandardMaterial;
          mat.map = t;
          mat.needsUpdate = true;
        }
      },
      undefined,
      () => {
        // onError: try alternate extensions quickly before finalizing placeholder
        if (!mounted) return;
        const base = imageUrl.replace(/\.(jpe?g|png|webp)$/i, '');
        const exts = ['jpeg', 'jpg', 'png', 'webp'];
        let tried = 0;
        const tryNext = () => {
          if (tried >= exts.length) {
            // all failed; ensure placeholder remains
            if (meshRef.current) {
              const mat = meshRef.current.material as THREE.MeshStandardMaterial;
              mat.map = placeholder;
              mat.needsUpdate = true;
            }
            return;
          }
          const candidate = `${base}.${exts[tried++]}`;
          loader.load(
            candidate,
            (t2) => {
              if (!mounted) return;
              if (currentTexRef.current && currentTexRef.current !== t2) {
                try {
                  currentTexRef.current.dispose();
                } catch {}
              }
              currentTexRef.current = t2;
              if (meshRef.current) {
                const mat = meshRef.current.material as THREE.MeshStandardMaterial;
                mat.map = t2;
                mat.needsUpdate = true;
              }
            },
            undefined,
            () => {
              tryNext();
            }
          );
        };
        tryNext();
      }
    );

    // animate scale on new image
    if (meshRef.current) {
      gsap.fromTo(
        meshRef.current.scale,
        { x: 0.6, y: 0.6, z: 0.6 },
        { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.6)' }
      );
    }

    return () => {
      mounted = false;
      // dispose loaded texture(s)
      if (currentTexRef.current) {
        try {
          currentTexRef.current.dispose();
        } catch {}
        currentTexRef.current = null;
      }
      try {
        // also dispose tex created by loader variable if different
        tex.dispose?.();
      } catch {}
    };
  }, [imageUrl]);

  return (
    <mesh ref={meshRef} scale={[1, 1, 1]}>
      <planeGeometry args={[4, 4]} />
      <meshStandardMaterial
        // initial material will be updated by loader in effect
        metalness={0.2}
        roughness={0.8}
      />
      {/* Golden frame */}
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(4.2, 4.2)]} />
        <lineBasicMaterial color="#D4AF37" linewidth={3} />
      </lineSegments>
    </mesh>
  );
}

export const ArtworkViewer = ({ artwork, onClose }: ArtworkViewerProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (artwork && overlayRef.current && contentRef.current) {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power2.out' }
      );

      gsap.fromTo(
        contentRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' }
      );
    }
  }, [artwork]);

  if (!artwork) return null;

  const handleClose = () => {
    if (overlayRef.current && contentRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
      });
      gsap.to(contentRef.current, {
        scale: 0.8,
        opacity: 0,
        duration: 0.3,
        ease: 'back.in(1.4)',
        onComplete: onClose,
      });
    }
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center p-6"
      onClick={handleClose}
    >
      <div
        ref={contentRef}
        className="relative w-full max-w-5xl h-[80vh] bg-card border-ornate rounded-lg overflow-hidden glow-gold-strong"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary-glow transition-colors duration-300 glow-gold"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid md:grid-cols-2 h-full">
          {/* Left: 3D Canvas with Artwork */}
          <div className="h-full bg-gradient-to-br from-secondary/20 to-accent/20">
            {/* remount Canvas when artwork changes so textures reset reliably */}
            <Canvas key={artwork.id} camera={{ position: [0, 0, 5], fov: 50 }}>
              <ambientLight intensity={0.6} />
              <pointLight position={[10, 10, 10]} intensity={1} color="#D4AF37" />
              <pointLight position={[-10, -10, -10]} intensity={0.5} />
              <spotLight
                position={[0, 10, 5]}
                angle={0.3}
                penumbra={1}
                intensity={1.5}
                color="#D4AF37"
              />
              <ArtworkPlane imageUrl={artwork.image_url} />
              <OrbitControls
                enableZoom={true}
                minDistance={3}
                maxDistance={8}
                autoRotate
                autoRotateSpeed={0.5}
              />
            </Canvas>
          </div>

          {/* Right: Artwork Details */}
          <div className="h-full overflow-y-auto bg-parchment p-8 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-gradient-gold">
                {artwork.title}
              </h2>
              <div className="h-1 w-20 bg-gradient-to-r from-primary via-coral to-accent rounded-full" />
            </div>

            <p className="text-lg text-foreground/80 font-body leading-relaxed">
              {artwork.description}
            </p>

            <div className="space-y-3 pt-4">
              <div className="flex items-start gap-3">
                <span className="text-primary font-royal text-sm">Style:</span>
                <span className="text-foreground font-body">Traditional Indian Miniature Art</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-primary font-royal text-sm">Medium:</span>
                <span className="text-foreground font-body">Handcrafted with Gold Leaf & Natural Pigments</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-primary font-royal text-sm">Inspiration:</span>
                <span className="text-foreground font-body">Mughal & Rajasthani Heritage</span>
              </div>
            </div>

            {/* Decorative element */}
            <div className="mt-8 pt-8 border-t border-primary/30">
              <p className="text-center text-sm text-muted-foreground font-body italic">
                Each piece is meticulously handcrafted to preserve traditional artistry
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
