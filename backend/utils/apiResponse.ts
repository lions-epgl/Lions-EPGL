import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function okResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return errorResponse("Validation failed", 422, error.flatten().fieldErrors);
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return errorResponse("A record with this unique value already exists.", 409);
  }
  console.error("API Error:", error);
  return errorResponse(
    error instanceof Error ? error.message : "Internal server error",
    500
  );
}
