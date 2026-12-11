import React from 'react';
import { MascotMalotinho } from './MascotMalotinho';
import { MascotMoedito } from './MascotMoedito';

interface MascotDuoProps {
  className?: string;
}

/** Dupla de mascotes: Malotinho ao lado do Moedito, usando as artes originais. */
export const MascotDuo: React.FC<MascotDuoProps> = ({ className = '' }) => (
  <div className={`flex items-end justify-center gap-1 sm:gap-2 ${className}`}>
    <MascotMalotinho size="md" animate={false} />
    <MascotMoedito size="md" animate={false} />
  </div>
);
