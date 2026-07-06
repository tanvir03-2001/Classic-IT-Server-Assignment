import multer, { MulterError } from "multer";
import path from "path";
import fs from "fs";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { getUploadsPath } from "../utils/uploadsPath";

const uploadDir = getUploadsPath();

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Support any image MIME type (image/*). Non-image files are rejected.
  // This enables JPG/PNG/WebP/GIF/SVG/HEIC etc. depending on client capability.
  if (file.mimetype?.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Only image files are allowed"));
  }
};

const multerUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const handleUpload = (fieldName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    multerUpload.single(fieldName)(req, res, (err) => {
      if (err instanceof MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(new ApiError(400, "Image size must be less than 5MB"));
        }
        return next(new ApiError(400, err.message));
      }
      if (err) {
        return next(err);
      }
      next();
    });
  };
};

export const upload = multerUpload;
