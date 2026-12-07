import React from 'react';
import { BRAND } from '../config/brand';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Isotipo de la marca. Si BRAND.logoUrl tiene un archivo, se muestra esa imagen;
 * si no, se dibuja un monograma con las iniciales de la empresa.
 */
export const Logo: React.FC<LogoProps> = ({ className = '', size = 48 }) => {
  if (BRAND.logoUrl) {
    return (
      <img
        src={BRAND.logoUrl}
        alt={`Logo de ${BRAND.name}`}
        width={size}
        height={size}
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 500 500"
      className={`${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Logo de ${BRAND.name}`}
    >
      {/* Circular background with white fill and very subtle border */}
      <circle cx="250" cy="250" r="230" fill="white" stroke="#ececec" strokeWidth="4" />

      {/* Top thick line */}
      <line x1="30" y1="120" x2="470" y2="120" stroke="#588f37" strokeWidth="10" strokeLinecap="round" />

      {/* Monogram */}
      <text
        x="250"
        y="210"
        fontFamily='"Montserrat", "Inter", "Helvetica", sans-serif'
        fontWeight="900"
        fontSize="150"
        fill="#588f37"
        textAnchor="middle"
        letterSpacing="-4"
        dominantBaseline="middle"
      >
        {BRAND.monogram}
      </text>

      {/* Bottom thick line */}
      <line x1="30" y1="285" x2="470" y2="285" stroke="#588f37" strokeWidth="10" strokeLinecap="round" />

      {/* Tagline below */}
      <text
        x="250"
        y="355"
        fontFamily='"Montserrat", "Inter", "Helvetica", sans-serif'
        fontWeight="800"
        fontSize="54"
        fill="#7c7c7c"
        textAnchor="middle"
        letterSpacing="3"
        dominantBaseline="middle"
      >
        {BRAND.wordmarkTagline.toUpperCase()}
      </text>
    </svg>
  );
};
