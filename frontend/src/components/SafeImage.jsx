import React, { useState, useEffect } from 'react';

const DEFAULT_CLASS_IMAGE = 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80';
const DEFAULT_AVATAR_IMAGE = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80';

export default function SafeImage({ src, alt, className, isAvatar = false, ...props }) {
  const fallback = isAvatar ? DEFAULT_AVATAR_IMAGE : DEFAULT_CLASS_IMAGE;
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt || 'YogaConnect'}
      className={className}
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      {...props}
    />
  );
}
