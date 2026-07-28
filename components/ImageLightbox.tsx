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
        <div className="relative z-10 w-full bg-gradient-to-b from-black/90 via-black/40 to-transparent p-4 md:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5">
          <div className="flex flex-col mr-4">
            {title && (
              <h2 className="text-sm md:text-lg font-bold text-gray-100 truncate max-w-[280px] sm:max-w-[450px] md:max-w-[600px]">
                {title}
              </h2>
            )}
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs text-gray-400 font-medium">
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

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center gap-2 md:gap-4 w-full md:w-auto justify-end">
            
            {/* Auto-Play Slideshow toggle */}
            {images.length > 1 && (
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-2 rounded-lg flex items-center justify-center transition-all duration-200 backdrop-blur-sm border ${
                  isPlaying 
                    ? 'bg-emerald-600 border-emerald-500 text-white animate-pulse' 
                    : 'bg-white/10 hover:bg-white/20 border-white/10 text-gray-300 hover:text-white'
                }`}
                title={isPlaying ? "Pausar presentación" : "Iniciar presentación automática"}
              >
                {isPlaying ? <Pause className="w-4 h-4 md:w-5 h-5" /> : <Play className="w-4 h-4 md:w-5 h-5" />}
              </button>
            )}

            {/* Auto-Enhance Sparkles */}
            <button
              onClick={() => setAutoEnhance(!autoEnhance)}
              className={`p-2 rounded-lg flex items-center justify-center transition-all duration-200 backdrop-blur-sm border ${
                autoEnhance 
                  ? 'bg-blue-600 border-blue-500 text-white' 
                  : 'bg-white/10 hover:bg-white/20 border-white/10 text-gray-300 hover:text-white'
              }`}
              title="Auto-Mejorar calidad (iluminación y nitidez)"
            >
              <Sparkles className={`w-4 h-4 md:w-5 h-5 ${autoEnhance ? 'text-yellow-300 animate-spin' : ''}`} />
            </button>

            {/* Rotate control */}
            <button
              onClick={handleRotate}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10"
              title="Rotar imagen 90°"
            >
              <RotateCw className="w-4 h-4 md:w-5 h-5" />
            </button>

            {/* Zoom Suite */}
            <div className="bg-white/10 rounded-lg p-1 flex items-center gap-1 backdrop-blur-sm border border-white/5">
              <button
                onClick={handleZoomOut}
                disabled={zoomScale <= 1}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Alejar (Zoom -)"
              >
                <ZoomOut className="w-4 h-4 md:w-5 h-5" />
              </button>
              <button
                onClick={handleResetZoom}
                disabled={zoomScale === 1 && rotation === 0}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Restablecer"
              >
                <RotateCcw className="w-4 h-4 md:w-5 h-5" />
              </button>
              <button
                onClick={handleZoomIn}
                disabled={zoomScale >= 3}
                className="p-1 px-2 hover:bg-white/10 rounded text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Acercar (Zoom +)"
              >
                <ZoomIn className="w-4 h-4 md:w-5 h-5" />
              </button>
            </div>

            {/* Download Button */}
            <button
              onClick={handleDownload}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10"
              title="Descargar imagen en alta definición"
            >
              <Download className="w-4 h-4 md:w-5 h-5" />
            </button>

            {/* Fullscreen Trigger */}
            <button
              onClick={handleToggleFullscreen}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 hover:text-white transition-all duration-200 backdrop-blur-sm border border-white/10"
              title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
            >
              {isFullscreen ? <Minimize className="w-4 h-4 md:w-5 h-5" /> : <Maximize className="w-4 h-4 md:w-5 h-5" />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-red-650 rounded-full transition-all duration-200 backdrop-blur-sm shadow-md border border-white/15"
              title="Cerrar visor (Esc)"
            >
              <X className="w-5 h-5 text-gray-100" />
            </button>
          </div>
        </div>

        {/* Main Stage Area */}
        <div className="flex-grow w-full relative flex items-center justify-center overflow-hidden px-4 py-4">
          
          {/* Previous Button (Float) */}
          {images.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-4 md:left-8 z-10 p-3.5 bg-black/60 hover:bg-white text-white hover:text-black rounded-full transition-all duration-250 border border-white/15 shadow-xl hover:scale-105"
              title="Anterior"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Active Image container */}
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Ambient Blurred Lightbox Backdrop */}
            <div className="absolute inset-0 z-0 pointer-events-none select-none opacity-20 overflow-hidden">
              <img 
                src={images[currentIndex]} 
                alt="Backdrop blur" 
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
              className={`relative z-10 cursor-zoom-in flex items-center justify-center w-full h-full`}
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
                  alt={`Image index ${currentIndex}`}
                  className="max-w-full max-h-full object-contain object-center pointer-events-none rounded-lg select-none shadow-2xl border border-white/5"
                  style={{
                    rotate: `${rotation}deg`,
                    filter: autoEnhance 
                      ? 'brightness(1.08) contrast(1.03) saturate(1.06)' 
                      : 'none',
                  }}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Next Button (Float) */}
          {images.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-4 md:right-8 z-10 p-3.5 bg-black/60 hover:bg-white text-white hover:text-black rounded-full transition-all duration-250 border border-white/15 shadow-xl hover:scale-105"
              title="Siguiente"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Instruction indicator */}
          <p className="absolute bottom-4 text-center text-xs text-white/50 pointer-events-none hidden md:block z-10 bg-black/40 px-4 py-1.5 rounded-full border border-white/5 backdrop-blur-sm">
            {zoomScale > 1 
              ? 'Arrastra la imagen ampliada para ver detalles. Doble clic para restablecer.' 
              : 'Gestos: Desliza izquierda/derecha para navegar. Doble clic para zoom. Teclado: ← →, Barra espaciadora (Auto-Play).'
            }
          </p>
        </div>

        {/* Thumbnail Selector Area */}
        {images.length > 1 && (
          <div className="w-full bg-black/90 border-t border-white/5 p-4 md:p-6 pb-6 lg:pb-8 select-none z-10">
            <div className="max-w-5xl mx-auto flex gap-3 overflow-x-auto pb-2 justify-start md:justify-center custom-scrollbar snap-x">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                    setRotation(0);
                  }}
                  className={`relative flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden transition-all duration-200 snap-center ${
                    currentIndex === idx
                      ? 'border-2 border-blue-500 scale-105 shadow-lg opacity-100 ring-2 ring-blue-500/30'
                      : 'border-2 border-transparent opacity-40 hover:opacity-100 hover:scale-[1.02]'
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
