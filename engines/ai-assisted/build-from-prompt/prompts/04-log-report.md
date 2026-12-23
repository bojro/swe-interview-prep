# Prompt 4: Log report (command line)

## The prompt

A small website writes one line to a log file for every request it serves. Build a command-line tool that
reads such a file and prints a short report: how busy the site was, which pages were requested most, how
many requests failed, and which requests were slowest. Some lines in real logs are damaged; the tool should
skip those, count them, and carry on.

## The log format

One request per line, fields separated by single spaces:

```
2026-03-01T09:15:02 GET /products/17 200 123
2026-03-01T09:15:03 GET /search?q=mug 200 87
2026-03-01T09:15:03 POST /cart 201 240
2026-03-01T09:15:04 GET /products/999 404 12
2026-03-01T09:15:09 GET /checkout 500 1830
this line is damaged and should be skipped
2026-03-01T10:02:44 GET /products/17 200 98
```

The fields are: timestamp, method, path, status code, and response time in milliseconds.

## Ground rules

- Python 3, standard library only.
- Run as `python3 logreport.py <file>` (or `python logreport.py <file>` on Windows).
- Part of the job is making a realistic test file of at least 200 lines. You may ask the AI to write a
  generator, but you must be able to say what is in the file and why your report's numbers are right for it.

## Acceptance checklist (you demo each line at the end)

1. The report prints the total number of valid requests and the number of skipped lines.
2. It prints the number of requests per status class: 2xx, 3xx, 4xx, 5xx.
3. It prints the five most requested paths with their counts. The query string is ignored, so `/search?q=mug`
   and `/search?q=cup` count as `/search`.
4. It prints the five slowest requests, with timestamp, path and time.
5. It prints the average and the median response time.
6. It prints requests per hour, in time order.
7. A missing file, an empty file, and a file with only damaged lines each give a sensible result or message,
   never a traceback.
8. At least four automated tests on small hand-written inputs where you worked out the right answer
   yourself, including the median for an even number of requests and a tie in the top paths.

## Stretch goals (only if the checklist is done and verified)

- `--from` and `--to` options to report on a time window.
- `--json` to print the report as JSON instead of text.
- The 95th percentile response time, with a sentence on how you defined it.
- Group paths that differ only by a number, so `/products/17` and `/products/42` count as `/products/<id>`.

## Things to decide (and say out loud)

What counts as a damaged line. How ties are ordered. Whether the whole file is held in memory, and what you
would change for a file of several gigabytes.
