import { iniciais } from '../../lib/indices';
export function GET() {
  return Response.json(iniciais);
}
