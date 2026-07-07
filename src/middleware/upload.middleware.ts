import multer, { MulterError } from "multer";
import { Request, Response, NextFunction } from "express";
import {
  isAllowedImageMimeType,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGE_SIZE_MB,
  ALLOWED_IMAGE_LABEL,
} from "../constants/imageUpload";
import { ApiError } from "../utils/ApiError";

const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (isAllowedImageMimeType(file.mimetype)) {
    cb(null, true);
    return;
  }

  cb(
    new ApiError(
      400,
      `Unsupported image format. Allowed formats: ${ALLOWED_IMAGE_LABEL}.`
    )
  );
};

const multerUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
});

export const handleUpload = (fieldName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    multerUpload.single(fieldName)(req, res, (err) => {
      if (err instanceof MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(
            new ApiError(400, `Image size must be less than ${MAX_IMAGE_SIZE_MB}MB`)
          );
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
