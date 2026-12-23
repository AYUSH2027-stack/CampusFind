import rateLimit from 'express-rate-limit';

export const writeActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many submissions from this IP. Please try again later.',
      errors: [],
    });
  },
});
