/**
 * Proxy route for media files stored on the backend.
 * Forwards requests from /media/* to the backend API and streams the response.
 * This allows the frontend to use relative URLs like /media/object-images/...
 * without CORS issues or exposing the backend URL to the client.
 */

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/v1";
// Remove /v1 suffix if present to get base URL
const BACKEND_BASE = BACKEND_URL.replace(/\/v1$/, "");

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const params = await context.params;
    const path = params.path.join("/");
    const backendUrl = `${BACKEND_BASE}/media/${path}`;

    // Forward the request to the backend
    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        // Forward auth token if present
        ...(request.headers.get("cookie")
          ? { cookie: request.headers.get("cookie")! }
          : {}),
      },
    });

    if (!response.ok) {
      return new NextResponse(null, { status: response.status });
    }

    // Stream the image response
    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Media proxy error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
