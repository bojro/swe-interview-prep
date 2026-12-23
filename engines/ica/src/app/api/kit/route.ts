// Added for the kit: lets the start script tell this copy of the engine apart from
// anything else that happens to be listening on the same port.
import path from 'node:path';

export async function GET() {
  // the engine runs from engines/ica, so the kit root is two folders up; the start
  // script compares it with its own, so a second copy of the kit starts its own engine
  return Response.json({ kit: 'swe-prep', root: path.resolve(process.cwd(), '..', '..') });
}
