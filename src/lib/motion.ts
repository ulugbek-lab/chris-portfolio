// Shared motion language: small transforms, consistent easing, no layout animation.
export const motionTokens = {
  entrance: 0.65,
  hover: 0.25,
  stagger: 0.08,
  distance: 16,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const revealFrames = {
  slide: { opacity: [0, 1], y: [motionTokens.distance, 0] },
  fade: { opacity: [0, 1] },
};
export const hoverLift = { y: -3, transition: { duration: motionTokens.hover } };
export const hoverImage = { scale: 1.025, transition: { duration: motionTokens.hover } };
