import jwt from "jsonwebtoken";

export const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET || "your-secret-key";
  const expiresIn = process.env.JWT_EXPIRE || "7d";

  return (jwt as any).sign({ id: userId }, secret, { expiresIn });
};
