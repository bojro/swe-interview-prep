import { NextRequest, NextResponse } from 'next/server';
import { getProblemById, stripHiddenTests } from '@/lib/problems';
import { getRun } from '@/lib/runs';

// Kit change: without ?run=<id> only Level 1 is sent in full (the setup page). With a run
// id, the levels that run has opened are sent; see stripHiddenTests in src/lib/problems.ts.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const problem = getProblemById(id);

  if (!problem) {
    return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  }

  const runId = request.nextUrl.searchParams.get('run');
  let run = null;
  if (runId) {
    run = await getRun(runId);
    // a run id that does not exist, or belongs to another problem, opens nothing extra
    if (!run || run.problemId !== problem.id) run = null;
  }

  return NextResponse.json(stripHiddenTests(problem, run));
}
