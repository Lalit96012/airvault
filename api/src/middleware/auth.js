import jwt from 'jsonwebtoken';

export const COOKIE = 'av_token';

export function setAuthCookie(res, config, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, config.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: `${config.JWT_EXPIRES_DAYS}d`,
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.COOKIE_SECURE,
    maxAge: config.JWT_EXPIRES_DAYS * 86400 * 1000,
  });
}

export const clearAuthCookie = (res, config) =>
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: config.COOKIE_SECURE });

export function requireAuth(config, users) {
  return async (req, res, next) => {
    try {
      const token = req.cookies?.av_token;
      if (!token) return res.status(401).json({ error: 'Not signed in.' });
      const { sub } = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
      const user = await users.findById(sub);
      if (!user) return res.status(401).json({ error: 'Not signed in.' });
      req.user = user;
      return next();
    } catch (err) {
      if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Not signed in.' });
      }
      return next(err);
    }
  };
}
