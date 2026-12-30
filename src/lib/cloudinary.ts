import { UploadApiResponse, v2 as cloudinary } from "cloudinary";
import { logger } from "@/lib/logger";

const AVATAR_FOLDER = "valoguess/users_avatars";

function getConfiguredCloudName(): string | null {
  try {
    const rawUrl = process.env.CLOUDINARY_URL;
    if (rawUrl) {
      const parsed = new URL(rawUrl);
      if (parsed.hostname) return parsed.hostname.toLowerCase();
    }
  } catch {
    return null;
  }
  const configured = cloudinary.config().cloud_name;
  return typeof configured === "string" && configured.trim()
    ? configured.trim().toLowerCase()
    : null;
}

export function getPublicIdFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== "res.cloudinary.com") {
      return null;
    }
    const cleanPath = parsed.pathname;
    const uploadIdx = cleanPath.indexOf("/upload/");
    if (uploadIdx === -1) return null;

    const afterUpload = cleanPath.slice(uploadIdx + "/upload/".length);
    const versionMatch = afterUpload.match(/(?:^|\/)v\d+\/(.+)$/);
    const assetPath = versionMatch ? versionMatch[1]! : afterUpload;
    if (!assetPath) return null;

    const lastSlash = assetPath.lastIndexOf("/");
    const lastDot = assetPath.lastIndexOf(".");
    const publicId = lastDot > lastSlash ? assetPath.slice(0, lastDot) : assetPath;
    return publicId || null;
  } catch {
    return null;
  }
}

export function isOwnedCloudinaryAvatarUrl(url: string, userId: string): boolean {
  if (!userId) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== "res.cloudinary.com") {
      return false;
    }
    const cloudName = getConfiguredCloudName();
    const firstSegment = parsed.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
    if (cloudName && firstSegment !== cloudName) {
      return false;
    }
    const publicId = getPublicIdFromUrl(url);
    return publicId === `${AVATAR_FOLDER}/${userId}_avatar`;
  } catch {
    return false;
  }
}

export async function deleteImageByUrl(url: string, expectedOwnerId?: string) {
  try {
    const publicId = getPublicIdFromUrl(url);
    if (!publicId || !publicId.startsWith(`${AVATAR_FOLDER}/`)) {
      return;
    }
    if (expectedOwnerId && publicId !== `${AVATAR_FOLDER}/${expectedOwnerId}_avatar`) {
      return;
    }

    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    logger.warn({ err, url }, "Failed to delete old image from Cloudinary");
  }
}

export async function uploadAvatarToCloudinary(
  file: File,
  userId: string,
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: AVATAR_FOLDER,
        public_id: `${userId}_avatar`,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "fill",
            gravity: "center",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, uploadResult) => {
        if (error) {
          reject(error);
          return;
        }
        if (!uploadResult) {
          reject(new Error("Cloudinary returned no result"));
          return;
        }
        resolve(uploadResult);
      },
    );

    uploadStream.end(buffer);
  });

  return result.secure_url;
}
