import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";

export const authorizeRoles =
  (...roles: string[]) =>
  (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Bạn không có quyền truy cập chức năng này",
      });
      return;
    }

    next();
  };

