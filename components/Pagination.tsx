import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  accentColorClass?: string; // e.g., 'bg-blue-900 shadow-blue-900/10' or 'bg-red-700 shadow-red-700/10'
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  accentColorClass = 'bg-blue-900',
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
      scrollToTop();
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
      scrollToTop();
    }
  };

  const handlePageClick = (page: number) => {
    onPageChange(page);
    scrollToTop();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Generate page numbers
  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  const startRange = (currentPage - 1) * itemsPerPage + 1;
  const endRange = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col items-center justify-center py-6 border-t border-gray-100 mt-4 select-none font-sans">
      <div className="flex items-center gap-1">
        {/* Prev Button */}
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all"
          title="Página anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Page Buttons */}
        {pages.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <button
              key={page}
              onClick={() => handlePageClick(page)}
              className={`flex items-center justify-center w-10 h-10 rounded-lg text-sm font-semibold transition-all duration-200 ${
                isCurrent
                  ? `${accentColorClass} text-white shadow-md active:scale-95`
                  : 'border border-transparent text-gray-700 hover:bg-gray-100 hover:text-black hover:border-gray-250 active:bg-gray-200'
              }`}
            >
              {page}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all"
          title="Página siguiente"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-gray-450 mt-3 font-medium">
        Mostrando <span className="font-bold text-gray-700">{startRange}-{endRange}</span> de{' '}
        <span className="font-bold text-gray-700">{totalItems}</span> propiedades
      </p>
    </div>
  );
};
