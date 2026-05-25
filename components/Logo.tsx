import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 48 }) => {
  return (
    <img 
      src="https://lh3.googleusercontent.com/aida/ADBb0ujEyfEnqjgdL8G_wymH--l_S6CmYkQdPpSJs9kS9v7OD2xbp1LXrlL2Kquj9o26ySGnURlvmZZdKRv7lyLyb1ILOPFvYJZzFXDprCIvYLCFbviuMZ1oQ4xV3NZKbCN_LSVrQL3mFwmt3bt3zdNlA4dSxu5lLbQidnjHxXc92v_EIsTYZBNwjkarpcuMZzRaugfIBgKt81uoVESXQDEXDrEsLKZFSxlKL1byBj9UumYVFeEu4BB-CMLhDhA" 
      alt="Roos Inmobiliaria" 
      className={`${className}`}
      style={{ height: size, width: 'auto', objectFit: 'contain' }}
    />
  );
};
