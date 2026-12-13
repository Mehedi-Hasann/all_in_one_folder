import { cloudinary, ensureCloudinaryConfigured } from "../config/cloudinary";
import { AppError } from "../utils/appError";

const UPLOAD_FOLDER = "shopnexus/products";

export interface UploadResult {
  url: string;
  publicId: string;
}

export const uploadService = {
  async uploadImage(
    buffer: Buffer,
    mimetype: string
  ): Promise<UploadResult> {
    ensureCloudinaryConfigured();

    const base64 = buffer.toString("base64");
    const dataUri = `data:${mimetype};base64,${base64}`;

    try {
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: UPLOAD_FOLDER,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch {
      throw new AppError(500, "Failed to upload image");
    }
  },

  async deleteImage(publicId: string): Promise<void> {
    ensureCloudinaryConfigured();

    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch {
      throw new AppError(500, "Failed to delete image");
    }
  },
};
