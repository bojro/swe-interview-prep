# Notes on this copy of Open Gauntlet

This folder is a copy of Open Gauntlet (MIT license, see `LICENSE`; the author's own `README.md` is kept
unchanged and explains the format). The differences from the upstream project are listed here. Changed lines
in the source carry a comment that says "kit change".

## What differs from upstream

1. **A different problem set.** Two of the upstream problems are kept (`event-store`, `job-queue`). The
   other four upstream problems are not included here; they are in the upstream project. Six problems were
   written for this kit in the same four-level format: `room-booking`, `course-enrollment`,
   `feature-flags`, `parcel-lockers`, `tournament-ladder` and `fleet-dispatch`. The author's `README.md`
   still describes the upstream set.
2. **Reference solutions live outside the app, and the button for them is hidden.** Upstream keeps them
   in `problems/<id>/solutions/` and shows a "view reference solution" button next to Submit. Here they
   are in the kit's sealed `keys/ica/<id>/solutions/` folder (`src/lib/problems.ts`, `getSolutionCode`),
   and the button, with the rest of the developer panel, appears only when the run page is opened with
   `?dev` in the address. That flag hides the button and nothing more. The address behind it,
   `/api/problems/<id>/solution?level=N`, is not protected: it answers any request, with or without
   `?dev`, during a sitting or outside one. The same files are also readable on disk in `keys/ica`. So
   nothing in the engine stops you from looking at a reference solution; not looking is up to you, as it
   is with every other key in `keys/`. Hidden tests stay in `problems/<id>/level-N.test.json` because the
   app needs them to grade; do not open those files before an attempt.
3. **`src/app/api/kit/route.ts` was added.** It returns `{"kit":"swe-prep"}` and the folder of the kit
   this engine belongs to, so the kit's start script can tell this engine from another program, or from
   another copy of the kit, on the same port.
4. **The dev server listens on this computer only** (`next dev -H 127.0.0.1` in `package.json`). The engine
   runs whatever Python is submitted to it, so it must not be reachable from other machines on the network.
5. **`my-solutions/` is empty.** It is a place to keep your own finished solutions if you want to.
6. **A level's requirements are shown, and sent to the page, only when the level is open.** Upstream's
   setup page shows the full text of all four levels before the clock starts, and its server sends all
   four to the browser. The point of this format is that you design Level 1 without knowing what Level 3
   will ask for, so here:
   - The setup page shows the Level 1 briefing and only the titles of Levels 2 to 4
     (`src/app/run/new/[problemId]/page.tsx`).
   - The server sends a level's statement and visible tests only once that level is open
     (`stripHiddenTests` and `unlockedThrough` in `src/lib/problems.ts`, used by
     `src/app/api/problems/[id]/route.ts`). Level 1 is always open. A later level opens when the level
     before it has passed in the run the page names (`?run=<run id>`). Until then the page gets that
     level's number and title and nothing else. The problem list sends titles only.
   - The run page asks for the problem again when a level passes, and so receives the next statement
     at that moment (`submitLevel` in `src/hooks/useSession.ts`).
   - Running or submitting a level that is not open is refused with a 403 (`src/app/api/run/route.ts`,
     `src/app/api/validate/route.ts`).
   - When a sitting is over (all four levels passed, or time up) every level is sent, so the review
     screen can show what was not reached.
   - The home page no longer shows upstream's own descriptions of `event-store` and `job-queue`, which
     said what Levels 3 and 4 add (`src/app/page.tsx`). Those cards show the first line of `problem.md`.

   This guards against reading ahead by accident. It is not a lock: the level files are on disk in
   `problems/<id>/`, and the run record that decides what is open is updated by the page itself, so a
   hand-made request (or the `?dev` level buttons) can open a level early.
7. **There is no pause.** Upstream has a Pause button beside the timer. It is removed
   (`src/app/run/[runId]/page.tsx`, `src/components/Timer.tsx`, `src/hooks/useSession.ts`), and the server
   ignores a request to pause a run or to restart its clock (`src/app/api/runs/[id]/route.ts`). The clock
   runs from Start Session until the last level passes or time is up. A run that was paused in an older
   copy of the engine carries on from the time it had used when it was paused.
8. **The time limit is fixed.** Upstream lets you type any limit from 1 to 180 minutes on the setup page.
   Here the limit is the problem's own `time_limit_minutes` from its `meta.json` (90 for all eight). The
   setup page shows it without a box to edit, and the server sets it when the run is created and ignores
   a limit sent by the page (`src/app/api/runs/route.ts`).
9. **The test panel shows the real number of hidden tests.** Upstream's panel read "0 hidden tests"
   before the first submit, because hidden tests are never sent to the browser and it counted what it
   had. The server now sends the count, and only the count (`hiddenCount` in `src/lib/problems.ts`,
   read in `src/components/TestPanel.tsx`).
10. **System fonts.** Upstream loads two fonts through `next/font/google`, which downloads them from
    Google when the app is built or first served. The kit uses fonts already on the computer
    (`src/app/layout.tsx`, `src/app/globals.css`), so starting the engine downloads nothing.
11. **One type annotation** was added in `src/components/ICFGuide.tsx` so that `npx tsc --noEmit` passes.
    It changes nothing on the page.

## What a sitting needs from the network

A sitting needs an internet connection. The code editor (Monaco) is not part of the app: each time a run
page opens, the browser downloads it from a public CDN, `cdn.jsdelivr.net`
(`monaco-editor@0.55.1`, about a dozen script files and one stylesheet, through the default loader of
`@monaco-editor/react` in `src/components/Editor.tsx`). Without a connection the editor cannot load. The
clock starts all the same, because the run page starts it before the editor arrives, so check your
connection before you press Start Session.

That download is the only thing the engine's pages fetch from outside this computer. It was checked by
opening a run page and listing every address the page loaded: everything else came from `127.0.0.1`. The
request is an ordinary file download. It carries nothing about you, your code or your runs; the CDN sees
your IP address and browser type, as any website you visit does. Your code is run by Python on this
computer and your runs are saved in your home folder.

Next.js, the framework the engine is built on, collects anonymous usage statistics from its dev server
unless told not to. The kit's `npm start` turns that off (`NEXT_TELEMETRY_DISABLED=1` in
`scripts/start.mjs`). If you start the engine yourself with `npm run dev`, set that variable first, or run
`npx next telemetry disable` once in this folder.

## Run

Needs Node.js 20.9 or newer and Python 3.8 or newer on your PATH (`python3`, `python` or `py`).

```
npm install        # once
npm run dev        # http://localhost:3000   (another port: npm run dev -- -p 3001)
                   # the kit's npm start does this for you and picks a free port
```

Stop it with Ctrl+C. The commands are the same on macOS, Linux and Windows.

Your runs are saved as JSON under `.open-gauntlet/runs/` in your home folder, not in this folder. Delete
that folder to clear your history. There is nothing else to reset: every new run starts from the problem's
starter code.

## AI policy

Off. This imitates a timed online assessment with no assistant: one problem, four levels, 90 minutes, no
pause. Use your coach session only after the run, to review.
