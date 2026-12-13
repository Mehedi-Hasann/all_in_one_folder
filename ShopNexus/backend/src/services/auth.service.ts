import jwt from "jsonwebtoken";
import { User } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../utils/appError";
import { comparePassword, hashPassword } from "../utils/password";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { hashToken } from "../utils/tokenHash";
import {
  LoginInput,
  LogoutInput,
  RefreshTokenInput,
  RegisterInput,
} from "../validators/auth.validator";

type SafeUser = Omit<User, "password">;

function sanitizeUser(user: User): SafeUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

function getRefreshTokenExpiry(refreshToken: string): Date {
  const decoded = jwt.decode(refreshToken) as jwt.JwtPayload | null;

  if (!decoded?.exp) {
    throw new AppError(500, "Failed to parse refresh token expiry");
  }

  return new Date(decoded.exp * 1000);
}

async function storeRefreshToken(
  userId: string,
  refreshToken: string
): Promise<void> {
  await prisma.refreshToken.create({
    data: {
      token: hashToken(refreshToken),
      userId,
      expiresAt: getRefreshTokenExpiry(refreshToken),
    },
  });
}

async function issueTokenPair(user: User) {
  const accessToken = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken(user.id);

  await storeRefreshToken(user.id, refreshToken);

  return { accessToken, refreshToken };
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new AppError(409, "An account with this email already exists");
    }

    const hashedPassword = await hashPassword(input.password);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          name: input.name,
          phone: input.phone,
          role: "CUSTOMER",
        },
      });

      await tx.cart.create({
        data: { userId: created.id },
      });

      return created;
    });

    const tokens = await issueTokenPair(user);

    return {
      user: sanitizeUser(user),
      ...tokens,
    };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    const isValid = await comparePassword(input.password, user.password);

    if (!isValid) {
      throw new AppError(401, "Invalid email or password");
    }

    const tokens = await issueTokenPair(user);

    return {
      user: sanitizeUser(user),
      ...tokens,
    };
  },

  async refresh(input: RefreshTokenInput) {
    const payload = verifyRefreshToken(input.refreshToken);
    const tokenHash = hashToken(input.refreshToken);

    const stored = await prisma.refreshToken.findUnique({
      where: { token: tokenHash },
      include: { user: true },
    });

    if (!stored || stored.expiresAt < new Date()) {
      if (stored) {
        await prisma.refreshToken.delete({ where: { id: stored.id } });
      }
      throw new AppError(401, "Invalid or expired refresh token");
    }

    if (stored.userId !== payload.sub) {
      throw new AppError(401, "Invalid refresh token");
    }

    await prisma.refreshToken.delete({ where: { id: stored.id } });

    const tokens = await issueTokenPair(stored.user);

    return {
      user: sanitizeUser(stored.user),
      ...tokens,
    };
  },

  async logout(input: LogoutInput) {
    const tokenHash = hashToken(input.refreshToken);

    await prisma.refreshToken.deleteMany({
      where: { token: tokenHash },
    });
  },
};
