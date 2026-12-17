import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary if credentials exist
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    cloudinary_url: process.env.CLOUDINARY_URL,
  });
} else if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.formData();
    const file: File | null = data.get("file") as unknown as File;
    const requestedFolder = (data.get("folder") as string) || "cospace_profiles";
    const ALLOWED_FOLDERS = new Set(["cospace_profiles", "cospace_verifications", "cospace_avatars"]);
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : "cospace_profiles";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ALLOWED_MIME_TYPES = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
    ]);
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload a JPG, PNG, WebP, GIF, or PDF file." },
        { status: 400 }
      );
    }

    const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File is too large. Maximum allowed size is 5 MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = `data:${file.type};base64,${buffer.toString("base64")}`;

    // 1. Try uploading to Cloudinary
    if (
      process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY)
    ) {
      const uploadRes = await cloudinary.uploader.upload(base64Data, {
        folder,
        resource_type: "auto",
      });

      return NextResponse.json({
        url: uploadRes.secure_url,
        publicId: uploadRes.public_id,
        bytes: uploadRes.bytes,
      });
    }

    // 2. Fallback: Return data URL so user can test locally before setting Cloudinary credentials
    return NextResponse.json({
      url: base64Data,
      note: "Stored as data URI (add CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/API_KEY to .env for CDN hosting)",
    });
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const msg = error instanceof Error ? error.message : "Failed to upload file";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
