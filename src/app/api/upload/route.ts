import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

function sanitizeType(type: string) {
  return type.replace(/[^a-zA-Z0-9-_]/g, "") || "products";
}

function buildFileName(type: string, originalName: string) {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const fileExtension = originalName.split(".").pop()?.toLowerCase() || "jpg";

  return `${type}_${timestamp}_${randomString}.${fileExtension}`;
}

async function saveLocally(file: File, type: string, fileName: string) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const uploadsDir = path.join(process.cwd(), "public", "uploads", type);

  await mkdir(uploadsDir, { recursive: true });

  const absoluteFilePath = path.join(uploadsDir, fileName);
  await writeFile(absoluteFilePath, buffer);

  return `/uploads/${type}/${fileName}`;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const requestedType = (formData.get("type") as string) || "products";
    const type = sanitizeType(requestedType);

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed." },
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size too large. Maximum size is 5MB." },
        { status: 400 }
      );
    }

    const fileName = buildFileName(type, file.name);

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const blobPath = `uploads/${type}/${fileName}`;

        const { url } = await put(blobPath, buffer, {
          contentType: file.type,
          access: "public",
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });

        return NextResponse.json({
          success: true,
          imagePath: url,
          fileName,
          storage: "blob",
          message: "Image uploaded successfully",
        });
      } catch (blobError) {
        console.error("Blob upload failed, falling back to local storage:", blobError);
      }
    }

    const localPath = await saveLocally(file, type, fileName);

    return NextResponse.json({
      success: true,
      imagePath: localPath,
      fileName,
      storage: "local",
      message: "Image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
