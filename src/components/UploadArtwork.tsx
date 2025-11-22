import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { X, Upload as UploadIcon } from 'lucide-react';
import { toast } from 'sonner';
import gsap from 'gsap';
import { useEffect, useRef } from 'react';

interface UploadArtworkProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const UploadArtwork = ({ onClose, onSuccess }: UploadArtworkProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (overlayRef.current && contentRef.current) {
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
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      console.debug('selectedFile:', selectedFile);

      if (!selectedFile.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file || !title.trim() || !description.trim()) {
      toast.error('Please fill in all fields and select an image');
      return;
    }

    setUploading(true);

    try {
      // Prefer session user (more reliable across Supabase versions), fallback to getUser
      let user: any = null;
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        user = sessionData?.session?.user ?? null;
      } catch {
        // ignore
      }
      if (!user) {
        const { data: userData } = await supabase.auth.getUser();
        user = userData?.user ?? null;
      }

      if (!user) {
        toast.error('You must be logged in to upload artwork');
        setUploading(false);
        return;
      }

      // Upload image to storage
      const fileExt = (file.name.split('.').pop() ?? 'png').replace(/[^a-z0-9]/gi, '');
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('artworks')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        throw uploadError;
      }

      console.log('uploadData:', uploadData);

      // Get public URL (getPublicUrl is synchronous)
      const { data: publicData } = supabase.storage
        .from('artworks')
        .getPublicUrl(fileName);

      let publicUrl = publicData?.publicUrl ?? '';

      // fallback: build a best-effort public URL using env (if public bucket)
      if (!publicUrl) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (supabaseUrl) {
          // Supabase public storage URL pattern
          publicUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/artworks/${encodeURIComponent(fileName)}`;
        } else {
          // last resort: store the storage path so Gallery can resolve it later
          publicUrl = fileName;
        }
      }

      // Insert artwork metadata into database and return inserted row
      const { data: insertedData, error: dbError } = await supabase
        .from('artworks')
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim(),
          image_url: publicUrl,
        })
        .select()
        .single();

      if (dbError) {
        console.error('DB insert error:', dbError);
        throw dbError;
      }

      console.log('insertedData:', insertedData);

      toast.success('Artwork uploaded successfully!');

      // reset form quickly
      setFile(null);
      setPreview('');
      setTitle('');
      setDescription('');

      // notify parent to refresh gallery (Gallery.fetchArtworks)
      onSuccess?.();

      // close upload modal
      onClose();
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error?.message || 'Failed to upload artwork');
    } finally {
      setUploading(false);
    }
  };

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
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={handleClose}
    >
      <div
        ref={contentRef}
        className="relative w-full max-w-xl sm:max-w-2xl mx-auto bg-card border-ornate rounded-lg overflow-hidden glow-gold-strong"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary-glow transition-colors duration-300"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
          <h2 className="text-2xl sm:text-4xl font-display font-bold text-gradient-gold mb-2">
            Upload Artwork
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-primary via-coral to-accent rounded-full mb-6" />

          <form onSubmit={handleUpload} className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label htmlFor="image" className="font-body text-base">Artwork Image</Label>
              <div className="border-2 border-dashed border-primary/30 rounded-lg p-4 sm:p-6 text-center hover:border-primary/60 transition-colors">
                {preview ? (
                  <div className="space-y-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-56 w-auto mx-auto rounded-lg border-2 border-primary object-contain"
                    />
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setFile(null);
                          setPreview('');
                        }}
                        className="w-full sm:w-auto"
                      >
                        Change Image
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full sm:w-auto"
                      >
                        Choose Different File
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }}
                  >
                    <UploadIcon className="w-10 h-10 mx-auto text-primary mb-3" />
                    <p className="text-foreground font-body">Tap to upload or drag and drop</p>
                    <p className="text-sm text-muted-foreground font-body mt-2">
                      PNG, JPG or WEBP (max. 5MB)
                    </p>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      ref={fileInputRef}
                      className="sr-only"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title" className="font-body text-base">Title</Label>
              <Input
                id="title"
                type="text"
                placeholder="Enter artwork title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                required
                className="font-body w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-body text-base">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your artwork"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                rows={4}
                required
                className="font-body w-full"
              />
              <p className="text-sm text-muted-foreground">
                {description.length}/500 characters
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="w-full sm:w-1/2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="luxury"
                className="w-full sm:w-1/2"
                disabled={uploading || !file}
              >
                {uploading ? 'Uploading...' : 'Upload Artwork'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
