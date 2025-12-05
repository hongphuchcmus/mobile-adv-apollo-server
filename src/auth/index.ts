import jwt from "jsonwebtoken";

process.loadEnvFile(".env");

const jwtSecret = process.env.JWT_SECRET!;

interface UserAuthPayload {
  id: number;
  role: string;
}

export function signToken(payload: UserAuthPayload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: "1d" });
}

export function verifyToken(token: string): UserAuthPayload | null {
  try {
    return jwt.verify(token, jwtSecret) as UserAuthPayload;
  } catch (err) {
    return null;
  }
}
