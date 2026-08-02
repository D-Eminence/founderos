/**
 * File storage abstraction — local | S3 | R2 (Cloudflare)
 *
 * Env:
 *   UPLOAD_DRIVER=local|s3|r2
 *   S3_BUCKET=
 *   AWS_ACCESS_KEY_ID=
 *   AWS_SECRET_ACCESS_KEY=
 *   AWS_REGION=auto          (use "auto" for R2)
 *   S3_ENDPOINT=             (required for R2, e.g. https://<accountid>.r2.cloudflarestorage.com)
 *   S3_PUBLIC_URL=           (optional CDN / public base URL)
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export type UploadResult = {
  key: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
};

function getDriver() {
  return (process.env.UPLOAD_DRIVER || "local").toLowerCase();
}

function getS3Client() {
  const endpoint = process.env.S3_ENDPOINT || undefined;
  return new S3Client({
    region: process.env.AWS_REGION || "auto",
    endpoint,
    forcePathStyle: !!endpoint, // needed for R2 / MinIO
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  });
}

export async function uploadFile(file: {
  name: string;
  type: string;
  size: number;
  buffer: Buffer;
}): Promise<UploadResult> {
  const ext = path.extname(file.name) || "";
  const key = `uploads/${new Date().toISOString().slice(0, 10)}/${randomUUID()}${ext}`;
  const driver = getDriver();

  if (driver === "s3" || driver === "r2") {
    const bucket = process.env.S3_BUCKET;
    if (!bucket || !process.env.AWS_ACCESS_KEY_ID) {
      throw new Error(
        "S3/R2 not configured. Set S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY" +
          (driver === "r2" ? ", S3_ENDPOINT" : "")
      );
    }

    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.type || "application/octet-stream",
        // ACL public-read only if your bucket policy allows; prefer public URL via CDN
      })
    );

    const publicBase =
      process.env.S3_PUBLIC_URL ||
      (process.env.S3_ENDPOINT
        ? `${process.env.S3_ENDPOINT.replace(/\/$/, "")}/${bucket}`
        : `https://${bucket}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com`);

    return {
      key,
      fileName: file.name,
      fileUrl: `${publicBase.replace(/\/$/, "")}/${key}`,
      fileSize: file.size,
      mimeType: file.type || "application/octet-stream",
    };
  }

  // Local disk
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const localName = key.replace(/\//g, "_");
  await writeFile(path.join(uploadDir, localName), file.buffer);

  return {
    key: localName,
    fileName: file.name,
    fileUrl: `/uploads/${localName}`,
    fileSize: file.size,
    mimeType: file.type || "application/octet-stream",
  };
}

export async function deleteFile(key: string) {
  const driver = getDriver();
  if (driver === "s3" || driver === "r2") {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) return;
    const client = getS3Client();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return;
  }
  try {
    await unlink(path.join(process.cwd(), "public", "uploads", key));
  } catch {
    // ignore missing
  }
}
