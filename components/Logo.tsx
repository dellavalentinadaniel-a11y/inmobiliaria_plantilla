import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 48 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 500 500"
      className={`${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Circular background with white fill and very subtle border */}
      <circle cx="250" cy="250" r="230" fill="white" stroke="#ececec" strokeWidth="4" />
      
      {/* Top thick green line */}
      <line x1="30" y1="120" x2="470" y2="120" stroke="#588f37" strokeWidth="10" strokeLinecap="round" />
      
      {/* ROOS inside */}
      <text
        x="250"
        y="245"
        fontFamily='"Montserrat", "Inter", "Helvetica", sans-serif'
        fontWeight="900"
        fontSize="145"
        fill="#588f37"
        textAnchor="middle"
        letterSpacing="-3"
        dominantBaseline="middle"
      >
        ROOS
      </text>
      
      {/* Bottom thick green line */}
      <line x1="30" y1="285" x2="470" y2="285" stroke="#588f37" strokeWidth="10" strokeLinecap="round" />
      
      {/* PROPIEDADES below */}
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
        PROPIEDADES
      </text>
    </svg>
  );
};
