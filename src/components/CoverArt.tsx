import { useEffect, useState } from 'react';
import { coverUrl } from '../lib/format';

interface CoverArtProps {
  isbn: string;
  title: string;
  showPlaceholder?: boolean;
}

export function CoverArt({ isbn, title, showPlaceholder = true }: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const url = coverUrl(isbn);

  useEffect(() => {
    setFailed(false);
  }, [isbn]);

  if (!url || failed) {
    return showPlaceholder ? <span className="ph">{title}</span> : null;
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
