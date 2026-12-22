import { jsonWebResponse } from '../../server/http.js';

export default async (): Promise<Response> =>
  jsonWebResponse(404, { error: 'API route not found.', code: 'NOT_FOUND' });
