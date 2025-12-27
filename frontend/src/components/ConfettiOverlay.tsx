import React, { useEffect, useState, useCallback } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
}

interface ConfettiOverlayProps {
  show: boolean;
  onComplete?: () => void;
}

export function ConfettiOverlay({ show, onComplete }: ConfettiOverlayProps) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (show) {
      // Generate confetti pieces
      const colors = ['#2BD89A', '#8C7BFF', '#8FD694', '#F59E0B', '#EC4899'];
      const newPieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.5,
      }));
      
      setPieces(newPieces);

      // Clear confetti after animation
      const timer = setTimeout(() => {
        setPieces([]);
        onComplete?.();
      }, 3000);

      return () => {
        clearTimeout(timer);
        // Force cleanup pieces on unmount
        setPieces([]);
      };
    } else {
      // Immediately clear pieces when show becomes false
      setPieces([]);
    }
  }, [show, onComplete]);

  if (!show || pieces.length === 0) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      data-celebration-cleanup={!show || pieces.length === 0 ? "true" : "false"}
    >
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti absolute"
          style={{
            left: `${piece.x}%`,
            backgroundColor: piece.color,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            transform: `rotate(${piece.rotation}deg)`,
            animationDelay: `${piece.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

// Celebration trigger component
export function CelebrationTrigger({ 
  trigger, 
  children 
}: { 
  trigger: boolean; 
  children: React.ReactNode;
}) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (trigger) {
      setShowConfetti(true);
    } else {
      // Force immediate cleanup when trigger is false
      setShowConfetti(false);
    }
  }, [trigger]);

  const handleComplete = useCallback(() => {
    setShowConfetti(false);
  }, []);

  return (
    <>
      {children}
      <ConfettiOverlay 
        show={showConfetti} 
        onComplete={handleComplete} 
      />
    </>
  );
}