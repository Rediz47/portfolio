import type { ApiResult } from './chat.js';

const MAX_BODY_BYTES = 64 * 1024;
const textEncoder = new TextEncoder();

export const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export const jsonWebResponse = (
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>
): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });

export const handleWebJsonPost = async (
  request: Request,
  handler: (payload: unknown, request: Request) => Promise<ApiResult>
): Promise<Response> => {
  if (request.method !== 'POST') {
    return jsonWebResponse(
      405,
      { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' },
      { Allow: 'POST' }
    );
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonWebResponse(413, {
      error: 'Request payload too large.',
      code: 'PAYLOAD_TOO_LARGE',
    });
  }

  let payload: unknown;
  try {
    const raw = await request.text();
    if (textEncoder.encode(raw).byteLength > MAX_BODY_BYTES) {
      return jsonWebResponse(413, {
        error: 'Request payload too large.',
        code: 'PAYLOAD_TOO_LARGE',
      });
    }
    payload = JSON.parse(raw);
  } catch {
    return jsonWebResponse(400, {
      error: 'Invalid JSON request body.',
      code: 'INVALID_JSON',
    });
  }

  const result = await handler(payload, request);
  return jsonWebResponse(result.status, result.body, result.headers);
};
