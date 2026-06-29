import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  trailerUrl?: string;
  movieTitle: string;
}

function getEmbedUrl(url?: string): string | null {
  if (!url) return null;
  let videoId: string | null = null;

  try {
    if (url.includes('youtube.com/watch')) {
      const urlObj = new URL(url);
      videoId = urlObj.searchParams.get('v');
    } else if (url.includes('youtu.be/')) {
      const parts = url.split('youtu.be/');
      if (parts.length > 1) {
        videoId = parts[1].split('?')[0];
      }
    } else if (url.includes('youtube.com/embed/')) {
      const parts = url.split('youtube.com/embed/');
      if (parts.length > 1) {
        videoId = parts[1].split('?')[0];
      }
    }
  } catch (e) {
    // Ignore URL parse errors, fallback to raw url if it fits embed pattern
  }

  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }
  
  // If it's already an embed link or a direct iframe source, return as-is
  if (url.includes('/embed/')) {
    return url;
  }
  
  return null;
}

export default function TrailerModal({ isOpen, onClose, trailerUrl, movieTitle }: Props) {
  if (!isOpen) return null;

  const embedUrl = getEmbedUrl(trailerUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      {/* Backdrop click close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Content wrapper */}
      <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl z-10 aspect-video">
        {/* Header */}
        <div className="absolute top-4 right-4 z-20 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-black/60 text-white/80 hover:text-white hover:bg-black/90 transition-all border border-white/10"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={`${movieTitle} Trailer`}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-8">
            <p className="text-lg font-medium mb-3">🎬 Không thể nhúng trailer trực tiếp</p>
            {trailerUrl && (
              <a
                href={trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors text-sm"
              >
                Xem trực tiếp trên YouTube
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
