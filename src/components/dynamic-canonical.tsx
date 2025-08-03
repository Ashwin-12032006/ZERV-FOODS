'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export const DynamicCanonical = () => {
  const pathname = usePathname();

  useEffect(() => {
    // Function to update canonical URL
    const updateCanonicalUrl = () => {
      // Remove any existing canonical link
      const existingCanonical = document.querySelector('link[rel="canonical"]');
      if (existingCanonical) {
        existingCanonical.remove();
      }

      // Create new canonical link with full URL
      const canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = `${window.location.origin}${pathname}`;
      
      // Insert the canonical link in the head after meta tags but before other scripts
      const head = document.head;
      const firstScript = head.querySelector('script');
      
      if (firstScript) {
        head.insertBefore(canonicalLink, firstScript);
      } else {
        head.appendChild(canonicalLink);
      }
    };

    // Update canonical URL immediately
    updateCanonicalUrl();

    // Also update on window load to ensure it's set correctly
    const handleLoad = () => {
      updateCanonicalUrl();
    };

    if (document.readyState === 'loading') {
      window.addEventListener('load', handleLoad);
      return () => window.removeEventListener('load', handleLoad);
    } else {
      // If document is already loaded, update immediately
      updateCanonicalUrl();
    }
  }, [pathname]);

  return null;
}; 