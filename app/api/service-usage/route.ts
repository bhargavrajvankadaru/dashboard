import { getUsage } from '../../../lib/usage';

export function GET(request: Request) {
  try {
    return Response.json(getUsage(new URL(request.url).searchParams));
  } catch (error) {
    if (error instanceof RangeError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
