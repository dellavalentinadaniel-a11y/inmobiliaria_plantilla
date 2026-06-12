import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, Maximize } from 'lucide-react';

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex,
  isOpen,
  onClose,
  title,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync index when initialIndex or images change
  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, [initialIndex, isOpen]);

  // Handle keyboard events
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        handleNext();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Prevent background scrolling when lightbox is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, currentIndex, images]);

  if (!isOpen || images.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => {
      const nextScale = Math.max(prev - 0.5, 1);
      if (nextScale === 1) {
        setPanOffset({ x: 0, y: 0 });
      }
      return nextScale;
    });
  };

  const handleResetZoom = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleDoubleTap = () => {
    if (zoomScale > 1) {
      handleResetZoom();
    } else {
      setZoomScale(2);
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="image-visualizer-portal" 
        className="fixed inset-0 z-55 flex flex-col justify-between bg-black/95 backdrop-blur-md text-white select-none overflow-hidden font-sans"
        ref={containerRef}
      >
        {/* Top bar */}
        <div className="relative z-10 w-full bg-gradient-to-b from-black/80 to-transparent p-4 md:p-6 flex justify-between items-center">
          <div className="flex flex-col mr-4">
            {title && (
              <h2 className="text-sm md:text-lg font-bold text-gray-100 truncate max-w-[250px] md:max-w-[500px]">
                {title}
              </h2>
            )}
            <p className="text-xs text-gray-405 font-medium mt-0.5">
              Imagen {currentIndex + 1} de {images.length}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 md:gap-4">
            <div className="bg-white/10 rounded-lg p-1 flex items-center gap-1 backdrop-blur-sm border border-white/5">
              <button
                onClick={handleZoomOut}
                disabled={zoomScale <= 1}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Alejar (Zoom -)"
              >
                <ZoomOut className="w-4 h-4 md:w-5 h-5" />
              </button>
              <button
                onClick={handleResetZoom}
                disabled={zoomScale === 1}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Restablecer"
              >
                <RotateCcw className="w-4 h-4 md:w-5 h-5" />
              </button>
              <button
                onClick={handleZoomIn}
                disabled={zoomScale >= 3}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Acercar (Zoom +)"
              >
                <ZoomIn className="w-4 h-4 md:w-5 h-5" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-red-600 rounded-full transition-all duration-200 backdrop-blur-sm shadow border border-white/10"
              title="Cerrar (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Stage Area */}
        <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden px-4 py-4">
          
          {/* Previous Button (Float) */}
          {images.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-4 md:left-8 z-10 p-3 bg-black/50 hover:bg-white/90 text-white hover:text-black rounded-full transition-all duration-200 border border-white/10 shadow-lg"
              title="Anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Active Image container */}
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            <motion.div
              drag={zoomScale > 1}
              dragConstraints={{ left: -150 * zoomScale, right: 150 * zoomScale, top: -150 * zoomScale, bottom: 150 * zoomScale }}
              dragElastic={0.1}
              style={{
                x: panOffset.x,
                y: panOffset.y,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onDrag={(e, info) => {
                setPanOffset({
                  x: panOffset.x + info.delta.x,
                  y: panOffset.y + info.delta.y,
                });
              }}
              onDoubleClick={handleDoubleTap}
              className="cursor-zoom-in"
              animate={{ scale: zoomScale }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <motion.img
                key={currentIndex}
                src={images[currentIndex]}
                alt={`Image index ${currentIndex}`}
                className="max-w-full max-h-full object-contain object-center pointer-events-none"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
          </div>

          {/* Next Button (Float) */}
          {images.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-4 md:right-8 z-10 p-3 bg-black/50 hover:bg-white/90 text-white hover:text-black rounded-full transition-all duration-200 border border-white/10 shadow-lg"
              title="Siguiente"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Instruction indicator */}
          <p className="absolute bottom-4 text-center text-xs text-white/50 pointer-events-none hidden md:block">
            {zoomScale > 1 
              ? 'Arrastra la imagen ampliada para ver detalles. Doble clic para restablecer.' 
              : 'Doble clic en la imagen para ampliar. Usa las flechas del teclado ← →.'
            }
          </p>
        </div>

        {/* Thumbnail Selector Area */}
        {images.length > 1 && (
          <div className="w-full bg-black/80 border-t border-white/5 p-4 md:p-6 pb-6 lg:pb-8 select-none">
            <div className="max-w-5xl mx-auto flex gap-3 overflow-x-auto pb-2 justify-start md:justify-center custom-scrollbar snap-x">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className={`relative flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-md overflow-hidden transition-all duration-200 snap-center ${
                    currentIndex === idx
                      ? 'border-2 border-white scale-100 shadow-md opacity-100'
                      : 'border-2 border-transparent opacity-40 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
};
