import { useState } from 'react';
import { Hero } from '@/components/Hero';
import { Gallery } from '@/components/Gallery';
import { ArtworkViewer } from '@/components/ArtworkViewer';
import { About } from '@/components/About';
import { Contact } from '@/components/Contact';
import { Header } from '@/components/Header';

interface Artwork {
  id: string;
  image_url: string;
  title: string;
  description: string;
  user_id: string;
}

const Index = () => {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  const handleArtworkClick = (artwork: Artwork) => {
    setSelectedArtwork(artwork);
  };

  const handleCloseViewer = () => {
    setSelectedArtwork(null);
  };

  return (
    <>
      <Header />
      <main className="overflow-x-hidden pt-16">
        <Hero />
        <Gallery onArtworkClick={handleArtworkClick} />
        <About />
        <Contact />
        <ArtworkViewer artwork={selectedArtwork} onClose={handleCloseViewer} />
      </main>
    </>
  );
};

export default Index;
