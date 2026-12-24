import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { focusSection } from '../lib/focusSection';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > 500);
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0 });
    // This button disappears at the top of the page, so move focus somewhere that stays
    const home = document.getElementById('home');
    if (home) focusSection(home);
  };

  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-40 p-4 bg-gradient-to-r from-[#C2274B] to-[#DC2626] text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-200 animate-in fade-in zoom-in"
          aria-label="Scroll to top"
        >
          <ArrowUp size={24} />
        </button>
      )}
    </>
  );
}
