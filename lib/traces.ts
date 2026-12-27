import type { Slug } from './site'

// One real example followed through each project. Steps line up with `steps` in site.ts.
// RepoScope, LogLens and PanelPath samples are output from the projects themselves; the rest use their real formats with demo values.
export const traces: Record<Slug, { example: string; samples: string[] }> = {
  reposcope: {
    example: 'Asking RepoScope about its own code: “How are results ranked?”',
    samples: [
      `$ repointel index .

reposcope/answer.py
reposcope/chunker.py
reposcope/retrieval.py
reposcope/scanner.py
... 21 files in all`,
      `Indexed 21 files into 111 chunks.

function  92
block     10
class      9`,
      `$ repointel search "How are results ranked?"

15.19  reposcope/retrieval.py:52-83
       function search_chunks_hybrid
 8.72  README.md:1-80
 6.10  tests/test_cli.py:53-65
       function test_search_json_output`,
      `What the AI model is sent, best match first:

reposcope/retrieval.py:52-83 [function search_chunks_hybrid] score=15.19
def search_chunks_hybrid(
    chunks: list[CodeChunk],
    vector_store: "VectorStore",
    query: str,
    ...`,
    ],
  },
  chesssaga: {
    example: 'One student, from buying a course to answering a puzzle, with demo values.',
    samples: [
      `Price, from the CMS:
{ "price": 2500, "currency": "INR" }

HMAC-SHA256 of "order_demo_01|pay_demo_77"
received  5b5f63fe83164412...
computed  5b5f63fe83164412...

They match. Purchase saved, account created.`,
      `POST /api/get-video
{ "courseId": "course_demo",
  "videoKey": "demo/lesson-1.mp4" }

{ "success": true,
  "signedUrl": "https://...",
  "expiresIn": 3600 }`,
      `{ "atSec": 250,
  "fen": "6k1/5ppp/8/8/8/8/r4PPP/3R2K1 w - - 0 1",
  "prompt": "White to move. Finish the game.",
  "hint": "Look at the back rank.",
  "resumeSec": 390 }`,
      `Rd8           correct      play 255 to 300
h3, h4, g3    alternative  play 300 to 345
anything else mistake      try again, then 345 to 390

Then carry on from second 390.`,
    ],
  },
  flixio: {
    example: 'Someone opens the film “Heat”. The scores come from the 24 films in the demo above.',
    samples: [
      `{
  "title": "Heat",
  "genre": "Crime, Drama",
  "description": "A detective hunts a careful thief
    as his team plans a final bank heist."
}`,
      `Heat A detective hunts a careful thief as his
team plans a final bank heist. Crime, Drama`,
      `Word        Films with it   Weight

bank        1               3.53
heist       4               2.61
thief       4               2.61
crime       4               2.61
drama       12              1.65`,
      `0.27  Ocean’s Eleven
      team, crime, thief, heist
0.21  Dhoom 2
      plans, thief, heist
0.19  Inception
      plans, thief, heist`,
    ],
  },
  loglens: {
    example: 'One failed login, from the system journal to the screen.',
    samples: [
      `{
  "__REALTIME_TIMESTAMP": "1766741509000000",
  "PRIORITY": "3",
  "_SYSTEMD_UNIT": "sshd.service",
  "_PID": "2198",
  "MESSAGE": "Failed password for invalid user admin ..."
}`,
      `LogRecord(
  timestamp="2025-12-26T15:01:49",
  severity_num=3,
  severity_label="ERROR",
  message="Failed password for invalid user admin ..."
)`,
      `filter_logs(records, min_severity="error", keyword="failed")

yes  severity 3 is ERROR or worse
yes  "failed" is in the message

Kept.`,
      `2025-12-26 15:01:49  ERROR
Failed password for invalid user admin ...

sshd.service, PID 2198`,
    ],
  },
  translations: {
    example: 'An app asks for Hindi, and one word hasn’t been translated.',
    samples: [
      `GET /api/translations?projectId=demo&lang=hi
x-api-key: ********`,
      `key    translations:demo:hi
found  no, so it reads the database
kept   10 minutes once it’s ready`,
      `key     English   Hindi

save    Save      सहेजें
cancel  Cancel    missing`,
      `{
  "save": "सहेजें",
  "cancel": "Cancel"
}`,
    ],
  },
  panelpath: {
    example: 'A reader who has tried a few comics and likes the X-Men.',
    samples: [
      `{
  "familiarity": "FEW",
  "interests": ["XMEN"],
  "goal": "CHARACTERS",
  "scope": "SHORT"
}`,
      `X-Men Reading Journey

+3  covers the X-Men
+4  built for following characters
+2  27 issues is a short read
+2  right level after a few comics
+1  set in the main universe

12 in total`,
      `12  X-Men Reading Journey

"Covers the X-Men and mutants, which you picked."
"Built for following specific characters."

Or try:
 9  Daredevil: Born Again
 9  Planet Hulk & World War Hulk`,
      `Giant-Size X-Men #1   read

1 of 27 done, 4%
Next: Uncanny X-Men #129`,
    ],
  },
  timeguard: {
    example: 'A 14:00 meeting in Kolkata, for someone in New York.',
    samples: [
      `$ timeguard convert "2025-09-04 14:00" \\
    --from Asia/Kolkata --to America/New_York`,
      `4 September 2025

Asia/Kolkata       +05:30
America/New_York   -04:00`,
      `2025-09-04T14:00:00+05:30 (Asia/Kolkata)
-> 2025-09-04T04:30:00-04:00 (America/New_York)`,
      `$ timeguard dst-check "2025-09-04 14:00" \\
    --zone Asia/Kolkata

No DST transition within ±30m; time is stable`,
    ],
  },
  rika: {
    example: 'A build breaks while I’m coding.',
    samples: [
      `VS Code task finished, exit code 1

send("E fail")`,
      `Messages to the device are single lines of text:

E fail
  a build broke
M 34 61 48 52
  CPU, memory, disk and temperature
P play 42 345 Veridis Quo
  the song playing now`,
      `parse("E fail")

("build", False, "")`,
      `Last line used:  "Dead again. Delicious."
Picked:          "Off by one. Always is."

Next failure within 60 seconds: stays quiet`,
    ],
  },
}
