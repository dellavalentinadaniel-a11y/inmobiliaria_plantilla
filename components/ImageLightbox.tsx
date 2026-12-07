import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, 
  Maximize, Minimize, Sparkles, Play, Pause, Download, RotateCw 
} from 'lucide-react';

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoEnhance, setAutoEnhance] = useState(false);
  const [rotation, setRotation] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync index when initialIndex or isOpen changes
  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setIsPlaying(false);
    setRotation(0);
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
      } else if (e.key === ' ' && images.length > 1) {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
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

  // Slideshow Auto-Play timer loop
  useEffect(() => {
    if (!isPlaying || !isOpen || images.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      handleNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [isPlaying, isOpen, currentIndex, images]);

  // Handle fullscreen state change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  if (!isOpen || images.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setRotation(0);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setRotation(0);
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
    setRotation(0);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleDoubleTap = () => {
    if (zoomScale > 1) {
      handleResetZoom();
    } else {
      setZoomScale(2);
    }
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error('Error enabling fullscreen:', err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error('Error exiting fullscreen:', err));
    }
  };

  const handleDownload = () => {
    const url = images[currentIndex];
    const filename = url.split('/').pop() || `propiedad_${currentIndex + 1}.jpg`;
    
    // Fallback simple download
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Touch Swipe gestures logic
  const handleDragEnd = (event: any, info: any) => {
    if (zoomScale > 1) return; // Disallow swipe when zoomed in
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold) {
      handlePrev();
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="image-visualizer-portal" 
        className="fixed inset-0 z-[100] flex flex-col justify-between bg-black/98 backdrop-blur-xl text-white select-none overflow-hidden font-sans"
        ref={containerRef}
      >
        {/* Top bar */}
        <div className="relative z-10 w-full bg-gradient-to-b from-black/95 via-black/60 to-transparent p-3 sm:p-4 md:p-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2.5 md:gap-4 border-b border-white/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col min-w-0">
              {title && (
                <h2 className="text-sm md:text-lg font-bold text-gray-100 truncate max-w-[230px] sm:max-w-[420px] md:max-w-[600px]">
                  {title}
                </h2>
              )}
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-gray-400 font-medium tabular-nums">
                  Imagen {currentIndex + 1} de {images.length}
                </p>
                {isPlaying && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
              </div>
            </div>

            {/* Mobile-pinned Close Button for instant thumb reach */}
            <button
              type="button"
              onClick={onClose}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/10 hover:bg-accent-600 rounded-full transition-colors border border-white/15 shrink-0 dark:bg-gray-900/10"
              title="Cerrar visor"
              aria-label="Cerrar visor"
            >
              <X className="w-5 h-5 text-gray-100" />
            </button>
          </div>

          {/* Controls Bar - scrollable single row on narrow mobile screens */}
          <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto justify-start md:justify-end overflow-x-auto scrollbar-hide pb-0.5 md:pb-0">
            
            {/* Auto-Play Slideshow toggle */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`min-w-[40px] min-h-[40px] p-2 rounded-lg flex items-center justify-center transition-all duration-200 backdrop-blur-sm border shrink-0 ${
                  isPlaying 
                    ? 'bg-emerald-600 border-emerald-500 text-white animate-pulse' 
                    : 'bg-white/10 hover:bg-white/20 border-white/10 text-gray-300 hover:text-white'
                }`}
                title={isPlaying ? "Pausar presentación" : "Iniciar presentación automática"}
                aria-label={isPlaying ? "Pausar presentación" : "Iniciar presentación automática"}
              >
                {isPlaying ? <Pause className="w-4 h-4 md:w-5 md:h-5" /> : <Play className="w-4 h-4 md:w-5 md:h-5" />}
              </button>
            )}

            {/* Auto-Enhance Sparkles */}
            <button
              type="button"
              onClick={() => setAutoEnhance(!autoEnhance)}
              className={`min-w-[40px] min-h-[40px] p-2 rounded-lg flex items-center justify-center transition-all duration-200 backdrop-blur-sm border shrink-0 ${
                autoEnhance 
                  ? 'bg-blue-600 border-blue-500 text-white' 
                  : 'bg-white/10 hover:bg-white/20 border-white/10 text-gray-300 hover:text-white dark:bg-gray-900/10'
              }`}
              title="Auto-Mejorar calidad (iluminación y nitidez)"
              aria-label="Mejorar calidad de imagen"
            >
              <Sparkles className={`w-4 h-4 md:w-5 md:h-5 ${autoEnhance ? 'text-yellow-300' : ''}`} />
            </button>

            {/* Rotate control */}
            <button
              type="button"
              onClick={handleRotate}
              className="min-w-[40px] min-h-[40px] p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10 flex items-center justify-center shrink-0 dark:bg-gray-900/10"
              title="Rotar imagen 90°"
              aria-label="Rotar imagen"
            >
              <RotateCw className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Zoom Suite */}
            <div className="bg-white/10 rounded-lg p-1 flex items-center gap-1 backdrop-blur-sm border border-white/5 shrink-0 dark:bg-gray-900/10">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomScale <= 1}
                className="min-w-[36px] min-h-[36px] p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                title="Alejar (Zoom -)"
                aria-label="Alejar"
              >
                <ZoomOut className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                disabled={zoomScale === 1 && rotation === 0}
                className="min-w-[36px] min-h-[36px] p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                title="Restablecer"
                aria-label="Restablecer vista"
              >
                <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomScale >= 3}
                className="min-w-[36px] min-h-[36px] p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                title="Acercar (Zoom +)"
                aria-label="Acercar"
              >
                <ZoomIn className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              className="min-w-[40px] min-h-[40px] p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10 flex items-center justify-center shrink-0 dark:bg-gray-900/10"
              title="Descargar imagen en alta definición"
              aria-label="Descargar imagen"
            >
              <Download className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Fullscreen Trigger */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="hidden sm:flex min-w-[40px] min-h-[40px] p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10 items-center justify-center shrink-0 dark:bg-gray-900/10"
              title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              aria-label="Pantalla completa"
            >
              {isFullscreen ? <Minimize className="w-4 h-4 md:w-5 md:h-5" /> : <Maximize className="w-4 h-4 md:w-5 md:h-5" />}
            </button>

            {/* Desktop Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="hidden md:flex min-w-[44px] min-h-[44px] p-2 bg-white/10 hover:bg-accent-600 rounded-full transition-all duration-200 backdrop-blur-sm shadow-md border border-white/15 items-center justify-center shrink-0 dark:bg-gray-900/10"
              title="Cerrar visor (Esc)"
              aria-label="Cerrar visor"
            >
              <X className="w-5 h-5 text-gray-100" />
            </button>
          </div>
        </div>

        {/* Main Stage Area */}
        <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden px-2 sm:px-4 py-2 sm:py-4">
          
          {/* Previous Button (Float) */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 sm:left-4 md:left-8 z-20 min-w-[44px] min-h-[44px] p-2.5 md:p-3.5 bg-black/60 hover:bg-white text-white hover:text-black rounded-full transition-all duration-200 border border-white/15 shadow-xl active:scale-95 flex items-center justify-center dark:hover:text-white"
              title="Anterior"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          )}

          {/* Active Image container */}
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Ambient Blurred Lightbox Backdrop */}
            <div className="hidden sm:block absolute inset-0 z-0 pointer-events-none select-none opacity-20 overflow-hidden">
              <img 
                src={images[currentIndex]} 
                alt="" 
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover blur-3xl scale-110"
              />
            </div>

            <motion.div
              drag={zoomScale > 1}
              dragConstraints={{ 
                left: -200 * zoomScale, 
                right: 200 * zoomScale, 
                top: -200 * zoomScale, 
                bottom: 200 * zoomScale 
              }}
              dragElastic={0.15}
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
              className="relative z-10 cursor-zoom-in flex items-center justify-center w-full h-full"
              animate={{ scale: zoomScale }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            >
              <motion.div
                drag={zoomScale === 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={handleDragEnd}
                className="w-full h-full flex items-center justify-center pointer-events-auto"
              >
                <motion.img
                  key={currentIndex}
                  src={images[currentIndex]}
                  alt={`Imagen ${currentIndex + 1}`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain object-center pointer-events-none rounded-lg select-none shadow-2xl border border-white/5"
                  style={{
                    rotate: `${rotation}deg`,
                    filter: autoEnhance 
                      ? 'brightness(1.08) contrast(1.03) saturate(1.06)' 
                      : 'none',
                  }}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Next Button (Float) */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 sm:right-4 md:right-8 z-20 min-w-[44px] min-h-[44px] p-2.5 md:p-3.5 bg-black/60 hover:bg-white text-white hover:text-black rounded-full transition-all duration-200 border border-white/15 shadow-xl active:scale-95 flex items-center justify-center dark:hover:text-white"
              title="Siguiente"
              aria-label="Siguiente imagen"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          )}

          {/* Instruction indicator */}
          <p className="hidden md:block absolute bottom-4 text-center text-xs text-white/50 pointer-events-none z-10 bg-black/40 px-4 py-1.5 rounded-full border border-white/5 backdrop-blur-sm">
            {zoomScale > 1 
              ? 'Arrastra la imagen ampliada para ver detalles. Doble clic para restablecer.' 
              : 'Gestos: Desliza izquierda/derecha para navegar. Doble clic para zoom. Teclado: ← →, Barra espaciadora (Auto-Play).'
            }
          </p>
        </div>

        {/* Thumbnail Selector Area */}
        {images.length > 1 && (
          <div className="w-full bg-black/90 border-t border-white/5 p-3 md:p-6 pb-safe select-none z-10">
            <div className="max-w-5xl mx-auto flex gap-2.5 md:gap-3 overflow-x-auto pb-1 justify-start md:justify-center scrollbar-hide snap-x">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                    setRotation(0);
                  }}
                  aria-label={`Ver imagen ${idx + 1}`}
                  className={`relative flex-shrink-0 w-14 h-14 md:w-20 md:h-20 rounded-lg overflow-hidden transition-all duration-200 snap-center ${
                    currentIndex === idx
                      ? 'border-2 border-blue-500 scale-105 shadow-lg opacity-100 ring-2 ring-blue-500/30'
                      : 'border-2 border-transparent opacity-45 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Miniatura ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
};
