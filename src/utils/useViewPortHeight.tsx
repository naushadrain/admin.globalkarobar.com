import { useState, useEffect } from 'react';

const useViewportHeight = (): number => {
  const [height, setHeight] = useState<number>(window.innerHeight);

  useEffect(() => {
    const updateHeight = () => {
      setHeight(window.innerHeight);
    };

    window.addEventListener('resize', updateHeight);
    window.addEventListener('fullscreenchange', updateHeight);

    return () => {
      window.removeEventListener('resize', updateHeight);
      window.removeEventListener('fullscreenchange', updateHeight);
    };
  }, []);

  return height;
};

export default useViewportHeight;
