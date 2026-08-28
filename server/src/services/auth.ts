import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../models/User';
import { config } from '../config/env';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { UnauthorizedError, ConflictError, ValidationError } from '../utils/errors';
import type { RegisterInput, LoginInput } from '../utils/validation';

const SALT_ROUNDS = 12;

export async function register(input: RegisterInput) {
  const existing = await User.findOne({ $or: [{ email: input.email }, { handle: input.handle }] });
  if (existing) {
    const field = existing.email === input.email ? 'Email' : 'Handle';
    throw new ConflictError(`${field} already in use`);
  }

  const hashed = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({ ...input, password: hashed });

  const accessToken = signAccessToken(user._id.toString());
  const jti = uuidv4();
  const refreshToken = signRefreshToken(user._id.toString(), jti);
  user.refreshToken = jti;
  await user.save();

  return {
    user: { id: user._id, name: user.name, email: user.email, handle: user.handle, avatar: user.avatar },
    tokens: { accessToken, refreshToken },
  };
}

export async function login(input: LoginInput) {
  const user = await User.findOne({ email: input.email }).select('+password +refreshToken');
  if (!user) throw new UnauthorizedError('Invalid email or password');

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    throw new ValidationError(`Account locked. Try again in ${mins} minutes.`);
  }

  const match = await bcrypt.compare(input.password, user.password);
  if (!match) {
    user.failedAttempts += 1;
    if (user.failedAttempts >= config.lockout.threshold) {
      user.lockedUntil = new Date(Date.now() + config.lockout.windowMs);
      user.failedAttempts = 0;
    }
    await user.save();
    throw new UnauthorizedError('Invalid email or password');
  }

  user.failedAttempts = 0;
  user.lockedUntil = null;

  const jti = uuidv4();
  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = signRefreshToken(user._id.toString(), jti);
  user.refreshToken = jti;
  await user.save();

  return {
    user: { id: user._id, name: user.name, email: user.email, handle: user.handle, avatar: user.avatar },
    tokens: { accessToken, refreshToken },
  };
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const user = await User.findById(payload.userId).select('+refreshToken');
  if (!user) throw new UnauthorizedError('User not found');
  if (user.refreshToken !== payload.jti) throw new UnauthorizedError('Refresh token revoked');

  const newJti = uuidv4();
  const newAccessToken = signAccessToken(user._id.toString());
  const newRefreshToken = signRefreshToken(user._id.toString(), newJti);
  user.refreshToken = newJti;
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logout(userId: string) {
  await User.findByIdAndUpdate(userId, { $set: { refreshToken: null } });
}
