import React, { useState } from 'react';
import moeditoImage from '../assets/images/moedito.png';

interface MascotMoeditoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animate?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-12 h-12',
  md: 'w-24 h-24 md:w-28 md:h-28',
  lg: 'w-36 h-36 md:w-44 md:h-44',
  xl: 'w-48 h-48 md:w-60 md:h-60',
};

export const MascotMoedito: React.FC<MascotMoeditoProps> = ({
  size = 'md',
  className = '',
  animate = true,
}) => {
  const [imgError, setImgError] = useState(false);

  // Quando o consumidor define largura/altura via className, ele manda no tamanho
  const hasOwnSize = /(^|\s)(w-|h-|size-)/.test(className);
  const boxSize = hasOwnSize ? '' : SIZE_CLASSES[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${boxSize} ${
        animate ? 'transition-transform duration-300 hover:scale-105' : ''
      } ${className}`}
    >
      {!imgError ? (
        <img
          src={moeditoImage}
          alt="Moedito, a moedinha simpática"
          onError={() => setImgError(true)}
          draggable={false}
          decoding="async"
          className={`w-full h-full object-contain ${animate ? 'animate-float' : ''}`}
        />
      ) : (
        /* Fallback vetorial caso a imagem não carregue */
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Moedito"
        >
          <path d="M45 105 C20 90 20 60 30 50" stroke="#5D3A1A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="30" cy="50" r="8" fill="#FBBF24" stroke="#5D3A1A" strokeWidth="4" />
          <path d="M155 105 C180 90 185 70 175 60" stroke="#5D3A1A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="175" cy="60" r="8" fill="#FBBF24" stroke="#5D3A1A" strokeWidth="4" />
          <path d="M85 160 L80 185 L68 185" stroke="#5D3A1A" strokeWidth="6" strokeLinecap="round" />
          <path d="M115 160 L120 185 L132 185" stroke="#5D3A1A" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="68" cy="186" rx="10" ry="6" fill="#8C581F" />
          <ellipse cx="132" cy="186" rx="10" ry="6" fill="#8C581F" />
          <circle cx="100" cy="100" r="62" fill="#F59E0B" stroke="#8C581F" strokeWidth="7" />
          <circle cx="100" cy="100" r="54" fill="#FBBF24" stroke="#D97706" strokeWidth="4" />
          <circle cx="100" cy="100" r="46" fill="#FDE68A" />
          <circle cx="82" cy="88" r="9" fill="#291A0E" />
          <circle cx="80" cy="85" r="3" fill="#FFFFFF" />
          <circle cx="118" cy="88" r="9" fill="#291A0E" />
          <circle cx="116" cy="85" r="3" fill="#FFFFFF" />
          <path
            d="M90 108 Q100 120 110 108"
            stroke="#291A0E"
            strokeWidth="4"
            strokeLinecap="round"
            fill="#B91C1C"
          />
        </svg>
      )}
    </div>
  );
};
