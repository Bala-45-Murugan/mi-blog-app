import confetti from 'canvas-confetti';

const MI_COLORS = ['#004BA0', '#1E7BFF', '#F2C94C', '#FFE285', '#D1AB3E'];

/**
 * Championship Blue & Gold confetti burst when publishing a blog.
 */
export function fireChampionshipConfetti() {
  try {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: MI_COLORS
    });

    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.08, y: 0.65 },
        colors: MI_COLORS
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.92, y: 0.65 },
        colors: MI_COLORS
      });
    }, 180);
  } catch {
    // Gracefully ignore if canvas-confetti cannot render in headless env
  }
}

/**
 * Subtle golden sparkle burst when updating a blog.
 */
export function fireUpdateSparkle() {
  try {
    confetti({
      particleCount: 38,
      spread: 55,
      startVelocity: 28,
      origin: { y: 0.55 },
      colors: ['#F2C94C', '#FFE285', '#2484FF']
    });
  } catch {
    // Ignore
  }
}
