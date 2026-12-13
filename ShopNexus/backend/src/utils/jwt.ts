import jwt from "jsonwebtoken";
import { Role } from "../types/enums";
import { env } from "../config/env";
import { AppError } from "./appError";

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: Role;
}

export interface RefreshTokenPayload {
  sub: string;
}

export function signAccessToken(user: {
  id: string;
  email: string;
  role: Role;
}): string {
  const payload: AccessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function signRefreshToken(userId: string): string {
  const payload: RefreshTokenPayload = { sub: userId };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET
    ) as jwt.JwtPayload & AccessTokenPayload;

    if (!decoded.sub || !decoded.email || !decoded.role) {
      throw new AppError(401, "Invalid access token");
    }

    return {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "Access token expired");
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError(401, "Invalid access token");
    }
    throw error;
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET
    ) as jwt.JwtPayload & RefreshTokenPayload;

    if (!decoded.sub) {
      throw new AppError(401, "Invalid refresh token");
    }

    return { sub: decoded.sub };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "Refresh token expired");
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError(401, "Invalid refresh token");
    }
    throw error;
  }
}
