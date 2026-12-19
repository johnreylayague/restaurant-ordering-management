import { NextResponse } from "next/server";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  ALLOWED_MENU_IMAGE_FORMATS,
  generateCloudinaryUploadSignature,
} from "@/lib/cloudinary";
import { checkRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const SIGN_RATE_LIMIT = 15;
const SIGN_RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

export async function POST() {
  let userAccess;
  try {
    userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    const status = message.startsWith("UNAUTHORIZED:") ? 401 : 403;
    return NextResponse.json({ success: false, error: message }, { status });
  }

  const rateLimit = checkRateLimit(
    `cloudinary-sign:${userAccess.userId}`,
    SIGN_RATE_LIMIT,
    SIGN_RATE_WINDOW_MS,
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many upload requests. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  try {
    const signatureData = generateCloudinaryUploadSignature({
      allowedFormats: ALLOWED_MENU_IMAGE_FORMATS,
    });
    return NextResponse.json({ success: true, ...signatureData }, { status: 200 });
  } catch (error) {
    logger.error({ err: error }, "Failed to generate Cloudinary upload signature");
    return NextResponse.json(
      {
        success: false,
        error: "Image upload is not configured or temporarily unavailable.",
      },
      { status: 500 },
    );
  }
}
