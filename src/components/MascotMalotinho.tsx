import React, { useState } from 'react';
import malotinhoImage from '../assets/images/malotinho.png';

interface MascotMalotinhoProps {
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

export const MascotMalotinho: React.FC<MascotMalotinhoProps> = ({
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
          src={malotinhoImage}
          alt="Malotinho, a nota esperta com óculos escuros"
          onError={() => setImgError(true)}
          draggable={false}
          decoding="async"
          className="w-full h-full object-contain"
        />
      ) : (
        /* Fallback vetorial caso a imagem não carregue */
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Malotinho"
        >
          <path d="M50 110 C25 100 20 80 25 70" stroke="#1E3A24" strokeWidth="6" strokeLinecap="round" />
          <path d="M150 110 C175 100 180 80 175 70" stroke="#1E3A24" strokeWidth="6" strokeLinecap="round" />
          <path d="M85 165 L82 188 L70 188" stroke="#1E3A24" strokeWidth="6" strokeLinecap="round" />
          <path d="M115 165 L118 188 L130 188" stroke="#1E3A24" strokeWidth="6" strokeLinecap="round" />
          <rect
            x="50"
            y="45"
            width="100"
            height="120"
            rx="12"
            fill="#4ADE80"
            stroke="#166534"
            strokeWidth="6"
            transform="rotate(-4 100 105)"
          />
          <circle cx="100" cy="105" r="22" fill="#BBF7D0" stroke="#166534" strokeWidth="2" />
          <rect x="68" y="85" width="28" height="18" rx="6" fill="#1F2937" />
          <rect x="104" y="85" width="28" height="18" rx="6" fill="#1F2937" />
          <path d="M92 125 Q104 133 114 123" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
