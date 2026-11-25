import { useEffect, useState } from 'react';
import { coverUrl } from '../lib/format';

interface CoverArtProps {
  isbn: string;
  title: string;
  publisher?: string;
  img?: string;
  showPlaceholder?: boolean;
}

function clothTone(title: string): number {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 4;
}

export function CoverArt({ isbn, title, publisher, img, showPlaceholder = true }: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const url = img || coverUrl(isbn);

  useEffect(() => {
    setFailed(false);
  }, [isbn, img]);

  if (!url || failed) {
    if (!showPlaceholder) return null;
    const tone = clothTone(title);
    return (
      <div className={`ph ph-book cloth-${tone}`}>
        <span className="ph-title">{title}</span>
        {publisher ? <span className="ph-pub">{publisher}</span> : null}
      </div>
    );
  }

  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth < 9) setFailed(true);
      }}
      onError={() => setFailed(true)}
    />
  );
}
