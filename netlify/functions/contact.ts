import { handleContactRequest } from '../../server/contact.js';
import { handleWebJsonPost } from '../../server/http.js';
import { getClientIpFromHeaders } from '../../server/rateLimit.js';

export default async (request: Request): Promise<Response> =>
  handleWebJsonPost(request, (payload, req) => {
    const clientIp = getClientIpFromHeaders((name) => req.headers.get(name) ?? undefined);
    return handleContactRequest(payload, clientIp);
  });
