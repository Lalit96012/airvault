import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { clearAuthCookie, requireAuth, setAuthCookie } from '../middleware/auth.js';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: z.string().min(10).max(72), // bcrypt ignores bytes after 72
  businessName: z.string().trim().max(150).optional(),
});
const loginSchema = z.object({ email, password: z.string().min(1).max(72) });

const toPublic = ({ id, name, email: e, role, businessName }) => ({ id, name, email: e, role, businessName });
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

function badRequest(res, error) {
  const fields = new Map();
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fields.has(key)) fields.set(key, issue.message);
  }
  return res.status(400).json({ error: 'Please check the highlighted fields.', fields: Object.fromEntries(fields) });
}

export function createAuthRouter({ config, users, registerLimiter, loginLimiter }) {
  const router = Router();
  // Compared against when the email is unknown, so timing does not reveal which emails exist.
  const dummyHash = bcrypt.hashSync('not-a-real-password', config.BCRYPT_COST);

  router.post('/register', registerLimiter, wrap(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return badRequest(res, parsed.error);
    const { name, email: addr, password, businessName } = parsed.data;
    const taken = { error: 'An account with this email already exists.', fields: { email: 'Already registered.' } };
    if (await users.findByEmail(addr)) return res.status(409).json(taken);

    const passwordHash = await bcrypt.hash(password, config.BCRYPT_COST);
    let user;
    try {
      user = await users.create({ name, email: addr, passwordHash, businessName }); // role is never taken from the request
    } catch (err) {
      if (err.code === 'DUPLICATE') return res.status(409).json(taken);
      throw err;
    }
    setAuthCookie(res, config, user);
    return res.status(201).json({ user: toPublic(user) });
  }));

  router.post('/login', loginLimiter, wrap(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return badRequest(res, parsed.error);
    const user = await users.findByEmail(parsed.data.email);
    const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? dummyHash);
    if (!user || !ok) return res.status(401).json({ error: 'Invalid email or password.' });
    setAuthCookie(res, config, user);
    return res.json({ user: toPublic(user) });
  }));

  router.post('/logout', (req, res) => {
    clearAuthCookie(res, config);
    res.status(204).end();
  });

  router.get('/me', requireAuth(config, users), (req, res) => res.json({ user: toPublic(req.user) }));

  return router;
}
