import { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, X, Loader2, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { syncDisplayAfterPhotosChange } from '@/lib/profilePhotos';
import { cn } from '@/lib/utils';

type Props = {
  photos: string[];
  displayUrl: string;
  onChange: (next: { photos: string[]; displayUrl: string }) => void;
  folder?: string;
};

export default function ProfilePhotosEditor({
  photos,
  displayUrl,
  onChange,
  folder = 'profile-photos',
}: Props) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage.from('account-files').upload(fileName, file);
    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const { data: urlData } = supabase.storage.from('account-files').getPublicUrl(fileName);
    const url = urlData.publicUrl;
    const nextPhotos = photos.includes(url) ? photos : [...photos, url];
    onChange(
      syncDisplayAfterPhotosChange(
        nextPhotos,
        displayUrl || url,
      ),
    );
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAt = (index: number) => {
    const nextPhotos = photos.filter((_, i) => i !== index);
    onChange(syncDisplayAfterPhotosChange(nextPhotos, displayUrl));
  };

  const setDisplay = (url: string) => {
    onChange({ photos, displayUrl: url });
  };

  return (
    <div className="space-y-2">
      <Label>Profile photos</Label>
      <p className="text-xs text-muted-foreground">
        Upload several photos. Star one as the display photo — only that one shows on the frontend.
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((url, i) => {
          const isDisplay = url === displayUrl;
          return (
            <div
              key={`${url}-${i}`}
              className={cn(
                'relative group overflow-hidden rounded-lg border bg-muted/30 aspect-square',
                isDisplay && 'ring-2 ring-primary',
              )}
            >
              <img src={url} alt="" className="h-full w-full object-cover" />
              {isDisplay ? (
                <Badge className="absolute left-1 top-1 gap-1 text-[10px]">
                  <Star className="h-3 w-3 fill-current" />
                  Display
                </Badge>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-black/55 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                {!isDisplay ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-7 flex-1 px-1 text-[10px]"
                    onClick={() => setDisplay(url)}
                  >
                    Set display
                  </Button>
                ) : (
                  <span className="flex h-7 flex-1 items-center justify-center text-[10px] text-white">
                    Shown on frontend
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  className="h-7 w-7 shrink-0 p-0"
                  onClick={() => removeAt(i)}
                  aria-label="Remove photo"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="gap-2"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {uploading ? 'Uploading…' : 'Add photo'}
      </Button>
      <input ref={inputRef} type="file" accept="image/*" onChange={(e) => void handleUpload(e)} className="hidden" />
    </div>
  );
}
