import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";
import { validateImageFile } from "../constants/imageUpload";
import { ApiError } from "./ApiError";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

export const uploadProductImage = async (
  file: Express.Multer.File
): Promise<CloudinaryUploadResult> => {
  if (
    !env.cloudinary.cloudName ||
    !env.cloudinary.apiKey ||
    !env.cloudinary.apiSecret
  ) {
    throw new ApiError(500, "Cloudinary is not configured on the server");
  }

  const validationError = validateImageFile(file.mimetype, file.size);
  if (validationError) {
    throw new ApiError(400, validationError);
  }

  try {
    const result = await cloudinary.uploader.upload(
      `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
      {
        folder: env.cloudinary.folder,
        resource_type: "image",
      }
    );

    return {
      secureUrl: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to upload image to Cloudinary";

    throw new ApiError(400, message);
  }
};

export const deleteProductImage = async (publicId?: string): Promise<void> => {
  if (!publicId) {
    return;
  }

  await cloudinary.uploader.destroy(publicId);
};
