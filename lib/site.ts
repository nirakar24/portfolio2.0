export const SITE_URL = 'https://nirakarjena.vercel.app'
export const EMAIL = 'nirakarjena249@gmail.com'
export const PHONE = '+91 74002 85472'
export const GITHUB = 'https://github.com/nirakar24'
export const LINKEDIN = 'https://www.linkedin.com/in/nirakar-jena-ab12b518b/'
export const DESCRIPTION =
  'Nirakar Jena is a software engineer working with React, .NET, Python and TypeScript. Open the projects and try them.'

export type Slug = 'reposcope' | 'chesssaga' | 'flixio' | 'loglens' | 'translations' | 'panelpath' | 'timeguard' | 'rika'
export type Project = {
  slug: Slug
  name: string // short name, used on windows and buttons
  fullName: string
  label: string // where it stands, in a few words
  task: string // what you can do in the demo
  summary: string
  stack: string
  links: { label: string; href: string }[]
  headline: string
  intro: string
  facts: [string, string][]
  problem: string[]
  role: string[]
  steps: [string, string][]
  decision: string[]
  status: string[]
  demoNote: string // what is real and what is sample data
}

// Pictures in public/shots, 2560 by 1600. The home page shows the first of each. Any project can be missing.
type Shot = { file: string; alt: string; note: string }

// How a physical project fits together. The list follows the numbers drawn on the picture.
export const assembly: Record<string, { shot: Shot; parts: [string, string][] } | undefined> = {
  rika: {
    shot: { file: 'rika-parts', alt: 'An exploded view of Rika, with its ten parts floating apart in order from the knob at the front to the back cover. The list below names each one.', note: 'Every part in the order it goes together. The boards are simplified and the wiring is left out.' },
    parts: [
      ['Knob', 'Turn it to move through the pages, and press it for the action on each one.'],
      ['Ring', 'A printed ring that frames the knob.'],
      ['Front panel', 'Acrylic, 2 mm thick, set flush into the case.'],
      ['Case', '3D-printed in black PETG, with posts and a cradle inside to hold the boards.'],
      ['Screen board', 'A 1.3-inch black-and-white OLED and the knob’s rotary encoder, on one module.'],
      ['Touch sensor', 'Taped under the top of the case. A pat on the head wakes Rika or clears an alert, and a long touch mutes her.'],
      ['Clock', 'A DS1302 with its own coin cell, so the time survives being unplugged.'],
      ['Buzzer', 'Plays short sounds for alerts and timers.'],
      ['Raspberry Pi Pico W', 'Runs all the code. It sits upside down so the wires plug in from above.'],
      ['Back cover', 'Held by four screws, so everything inside can be reached.'],
    ],
  },
}

export const shots: Record<string, Shot[] | undefined> = {
  reposcope: [{ file: 'reposcope-answers', alt: 'RepoScope answering two questions about its own code, each with the files and line numbers it used.', note: 'RepoScope answering questions about its own code, using a small AI model on my computer. This is its real output.' }],
  loglens: [
    { file: 'loglens-close', alt: 'LogLens up close: a table of system logs with their times and severity, beside the full details of the selected line.', note: 'Real system logs from my own computer, with the selected line’s details on the right.' },
    { file: 'loglens-window', alt: 'The whole LogLens window in a purple theme: services on the left, logs in the middle and details on the right.', note: 'The whole window in its Dracula theme, showing only the logs from systemd.' },
  ],
  chesssaga: [{ file: 'chesssaga', alt: 'A ChessSaga lesson paused at a puzzle: the chapter list, a chess board with possible moves marked, and the lesson video.', note: 'A lesson paused at a puzzle in the student area, with a sample course.' }],
  flixio: [{ file: 'flixio', alt: 'The Godfather’s page in Flixio, with its poster, description and rating above a row of recommended films.', note: 'A film’s page, with Flixio’s recommendations underneath. Film details and posters come from TMDB.' }],
  translations: [{ file: 'translations', alt: 'The translation dashboard: coverage for each language above a table of words, with two missing words marked in red.', note: 'The admin screen, with sample data. Missing words are marked in red.' }],
  panelpath: [{ file: 'panelpath', alt: 'The reading path for Jonathan Hickman’s Avengers saga in PanelPath, with the first issue beside a progress panel.', note: 'A reading path on the live site. Comic covers belong to Marvel.' }],
  timeguard: [{ file: 'timeguard', alt: 'TimeGuard’s output for three commands: converting a time, checking for a clock change and checking a log file.', note: 'Three TimeGuard commands and their real output.' }],
  rika: [
    { file: 'rika-desk', alt: 'A photo of the real Rika, plugged in on a wooden desk with cables around it. Its screen shows the Curse Form and today’s focus sessions.', note: 'The real Rika, on my desk.' },
    { file: 'rika', alt: 'Rika, a small matte black desk device with a glossy front, the Curse Form on its screen and a knob in a grey ring.', note: 'Rika in her Curse Form, waiting for me to get back to work.' },
    { file: 'rika-close', alt: 'Rika’s front up close, with a focus timer on the screen beside the metal-edged knob.', note: 'Up close, during a focus session.' },
    { file: 'rika-inside', alt: 'Rika from behind with the back cover off: the screen board against the front, and the Pico W, clock and buzzer on the floor of the case.', note: 'From the back with the cover off, so you can see where each board sits. The wiring is left out.' },
    { file: 'rika-six', alt: 'Six of Rika’s screens: idle, build failed, incoming call, music player, focus timer and system use.', note: 'Six of her screens: waiting, a failed build, a phone call, music, a focus session and system use.' },
  ],
  creatorsaga: [{ file: 'creatorsaga', alt: 'The top of the CreatorSaga home page.', note: '' }],
}

// Strongest first, by how complex and how useful each one is.
export const projects: Project[] = [
  {
    slug: 'reposcope',
    name: 'RepoScope',
    fullName: 'RepoScope',
    label: 'Published on PyPI',
    task: 'Search my work',
    summary: 'Ask any codebase a question in plain English and get an answer that names the files it came from.',
    stack: 'Python, BM25 search, local embeddings, local AI models, optional Claude, Gemini or OpenAI',
    links: [
      { label: 'Install from PyPI', href: 'https://pypi.org/project/repointel/' },
      { label: 'View the code', href: 'https://github.com/nirakar24/RepoScope' },
    ],
    headline: 'RepoScope answers questions about your code',
    intro: 'Point it at a folder, ask in plain English, and get an answer that names the files it came from.',
    facts: [['Type', 'Personal project'], ['Built with', 'Python 3.11, FastAPI'], ['Works offline', 'Yes, answers included'], ['Status', 'Published on PyPI as repointel']],
    problem: [
      'Finding your way around an unfamiliar codebase is slow, and keyword search only helps if you already know the right word. I wanted to ask a normal question and see exactly which files the answer came from.',
    ],
    role: ['I designed and built all of it: the scanner, the search ranking, the AI answers, the command-line tool and the PyPI package.'],
    steps: [
      ['Scan', 'Finds the source files in your folder.'],
      ['Split', 'Cuts Python, JavaScript, TypeScript and C# by function or class. Other files are cut into blocks of 80 lines.'],
      ['Search', 'Ranks the pieces by keyword, with extra weight for matching names and paths. Search by meaning can be switched on.'],
      ['Answer', 'Sends only the best matches to the AI model, which writes an answer and cites them.'],
    ],
    decision: [
      'I left out the vector database, background workers and login system that many AI projects start with. The first version was one JSON file and keyword ranking, so I could prove the search was good before adding anything heavier.',
      'Search by meaning came later as an option. The two sets of results are merged by rank, so an exact function name still comes out on top.',
    ],
    status: [
      'Anyone can install it with one command. It works offline, answers included: a small AI model on your own computer can write them, and then your code never leaves it. An online AI key is optional. It has 27 automated tests.',
      'Using it on real projects showed me what to fix. One folder with a 31,000-file Python environment took about 6 minutes to index. It now skips folders like that as it scans, and the same job takes about 34 seconds.',
      'Testing it with a small model showed that the search was missing code. Anything above a file’s first function was never indexed. With that and two smaller fixes, the right code came up in the first four results for 13 of my 17 test questions, up from 6.',
      'It still rebuilds the whole index each time, and it splits code with patterns rather than a full parser. Those are the next two things I would improve.',
    ],
    demoNote: 'This runs RepoScope’s keyword ranking in your browser. Search my work, or pick a file of your own. Your file is never uploaded.',
  },
  {
    slug: 'translations',
    name: 'Translations',
    fullName: 'Translation Management System',
    label: 'Full-stack project',
    task: 'Switch the language',
    summary: 'One home for an app’s text in every language. Apps fetch it through an API, and missing words fall back to the default language.',
    stack: '.NET Web API, C#, EF Core, MySQL, JWT, React 19',
    links: [],
    headline: 'One home for an app’s text in every language',
    intro: 'Translators edit text in an admin panel. Apps ask the API for a language and always get a complete set of words back.',
    facts: [['Type', 'Full-stack project'], ['Back end', '.NET Web API, C#, EF Core'], ['Front end', 'React 19, Vite'], ['Data', 'MySQL, in-memory cache']],
    problem: [
      'When translations live inside an app’s code, fixing one word means a new release, and a missing word can leave a blank button. I wanted text to be editable at any time and never blank.',
    ],
    role: ['I built the database, the API, the admin panel and the import and export tools.'],
    steps: [
      ['Request', 'An app asks for a language and sends its project’s API key.'],
      ['Cache', 'If the same set was served in the last ten minutes, it comes straight from memory.'],
      ['Merge', 'Otherwise the default language is loaded first and the requested one is laid over it, so gaps are filled.'],
      ['Return', 'The app gets one flat list of keys and text, ready to use.'],
    ],
    decision: [
      'The fallback happens in the API, so no app has to handle missing words itself. The admin panel counts what is missing in each language, so a gap that users never see is still visible to the people who can fix it.',
    ],
    status: [
      'Admins sign in, add and edit text, import or export JSON files, see what is missing and replace a project’s API key. The admin panel can also ask Gemini for draft translations and tracks how much of it has been used.',
    ],
    demoNote: 'Sample text. The fallback follows the same rule as the API.',
  },
  {
    slug: 'rika',
    name: 'Rika',
    fullName: 'Rika',
    label: 'Electronics build',
    task: 'Start a focus session',
    summary: 'My first electronics build: a small desk companion that answers phone calls, shows messages, controls music, runs focus sessions and reacts to my code builds.',
    stack: 'Raspberry Pi Pico W, MicroPython, Bluetooth LE, C#, OpenSCAD',
    links: [{ label: 'View the code', href: 'https://github.com/nirakar24/Rika' }],
    headline: 'Rika is a desk companion I built to learn electronics',
    intro: 'A palm-sized device with a screen, a knob and a buzzer. It connects to my phone over Bluetooth for calls and messages, controls music on the phone and the laptop, runs focus sessions and reacts when my code builds or breaks.',
    facts: [['Board', 'Raspberry Pi Pico W'], ['Memory and storage', '264 KB of memory, 2 MB of flash'], ['Screen', '1.3-inch OLED, 128 by 64 pixels'], ['Controls', 'Knob with a button, touch pad on top'], ['Connections', 'Bluetooth LE to the phone, USB to the laptop'], ['Sound and time', 'Buzzer, and a clock with its own battery'], ['Case', '3D-printed in black PETG'], ['Code', 'MicroPython and C#']],
    problem: [
      'I had only ever written software for computers and browsers. I wanted to learn electronics by making something I would use every day, with a real screen, real wiring and very little memory.',
    ],
    role: ['I chose the parts, wired the board, wrote the software on the device and on the PC, and designed the case.'],
    steps: [
      ['Editor', 'An extension for VS Code notices when a build or test passes or fails.'],
      ['Computer', 'A small Windows app passes that on over USB, along with the time, system load and current song.'],
      ['Device', 'MicroPython on the Pico reads the message without stopping the screen, knob or timer.'],
      ['Reply', 'Rika picks a line it didn’t just use, then waits before commenting on another failure.'],
    ],
    decision: [
      'I kept the logic separate from the hardware. Timers, moods and page rules are plain Python that I can test on my PC in seconds, and only a thin layer touches the screen and pins.',
    ],
    status: [
      'Calls, messages, music, focus sessions, build reactions and system warnings all work, and there’s a small bug-hunting game too. The phone side needs Android and the free Gadgetbridge app. It sits on my desk in a case I designed in OpenSCAD.',
    ],
    demoNote: 'The replies are the ones on the device. The timer here runs in your browser.',
  },
  {
    slug: 'panelpath',
    name: 'PanelPath',
    fullName: 'PanelPath',
    label: 'Fan project, in review',
    task: 'Find a place to start',
    summary: 'Helps new Marvel readers find a starting point, follow the right order and keep their place.',
    stack: 'React 19, TypeScript, Express 5, PostgreSQL, Drizzle, Zod',
    links: [{ label: 'Visit the live site', href: 'https://panelpath.onrender.com' }, { label: 'View the code', href: 'https://github.com/nirakar24/PanelPath' }],
    headline: 'PanelPath tells new Marvel readers where to start',
    intro: 'Answer a few questions, get a reading path with the reasons behind it, and tick off issues as you go.',
    facts: [['Type', 'Personal project'], ['Front end', 'React 19, Tailwind 4, TanStack Query'], ['Back end', 'Express 5, PostgreSQL, Drizzle'], ['Status', 'Live; catalogue in review']],
    problem: [
      'Marvel has more than eighty years of comics, and one story can run across several series at once. New readers don’t know where to begin, and most reading orders don’t say which issues you can skip.',
    ],
    role: ['I built the whole thing: data model, API, sign-in, reading paths, recommendations, admin tools and the interface.'],
    steps: [
      ['Ask', 'Four questions: what you like, how much you’ve read, what you want and how long a read.'],
      ['Score', 'Each path earns points for matching your answers and loses them for being too hard or too long.'],
      ['Explain', 'The best match comes back with its reasons, plus two alternatives.'],
      ['Track', 'Progress counts only the issues that matter to the story, so optional ones never hold you back.'],
    ],
    decision: [
      'Recommendations use plain scoring rules, not AI. The same answers always give the same path, every suggestion can explain itself, and the rules are easy to test.',
      'The rules sit in a package shared by the website and the API, so both follow the same types and the same checks.',
    ],
    status: [
      'The app is live and works from sign-up to finished path, with 19 automated tests. The catalogue of 283 issues and 17 paths is still a draft, and a path can’t be published until its order has been checked.',
      'PanelPath is a fan project and isn’t connected to Marvel.',
    ],
    demoNote: 'This is PanelPath’s own recommendation code, running on 14 of its draft paths.',
  },
  {
    slug: 'loglens',
    name: 'LogLens',
    fullName: 'LogLens',
    label: 'Published on the AUR',
    task: 'Find the problem',
    summary: 'A Linux log viewer that runs in the terminal, published on the Arch User Repository. Think of Windows Event Viewer, for systemd.',
    stack: 'Python, Textual, systemd journal, AUR packaging',
    links: [
      { label: 'Get it on the AUR', href: 'https://aur.archlinux.org/packages/loglens' },
      { label: 'View the code', href: 'https://github.com/nirakar24/Loglens' },
    ],
    headline: 'LogLens makes Linux logs easy to search, and it’s on the AUR',
    intro: 'Browse system logs by service, filter them by severity and open any line to see everything behind it. Arch Linux users can install it with one command.',
    facts: [['Type', 'Open-source tool'], ['Install', 'yay -S loglens'], ['Built with', 'Python, Textual'], ['Status', 'Published on the AUR']],
    problem: [
      'Linux keeps detailed logs, but reading them usually means running journalctl again and again: one command for a service, another for errors only, another to search for a word. I wanted to see everything in one screen and narrow it down from there.',
    ],
    role: ['I built the log engine, the terminal interface and the tests, then packaged it for Arch Linux and published it on the AUR.'],
    steps: [
      ['Read', 'Lines stream in from the systemd journal, or from a plain text or JSON log file.'],
      ['Normalise', 'Every line becomes the same kind of record: time, severity, message and the original data.'],
      ['Filter', 'Severity, keyword and service filters combine, so a record has to match all of them.'],
      ['Show', 'Services on the left, logs in the middle, and full details of the selected line on the right.'],
    ],
    decision: [
      'The engine knows nothing about the interface. It can be used from any Python script, and the terminal app is just one thing built on top of it.',
      'Log sources plug in by name, so support for something like Docker can be added without touching the filters or the screen.',
    ],
    status: [
      'It’s published on the AUR as loglens. Once installed, it starts with the command logtui. The engine has its own automated tests.',
      'Live follow is still basic, and it reads one source at a time. Exporting filtered logs from the screen is on the list.',
    ],
    demoNote: 'Sample logs, filtered with the same rules as LogLens. You can paste a log of your own, and it never leaves your browser. For plain text, this version also reads the level from the words in each line.',
  },
  {
    slug: 'chesssaga',
    name: 'ChessSaga',
    fullName: 'ChessSaga',
    label: 'Live client site',
    task: 'Play a lesson move',
    summary: 'A chess academy’s website and learning platform. The video lessons stop for a puzzle, and the student’s move decides what plays next.',
    stack: 'React, Sanity CMS, Supabase, Cloudflare R2, Razorpay, chess.js',
    links: [{ label: 'Visit the live site', href: 'https://www.chesssaga.com' }],
    headline: 'ChessSaga’s lessons react to the move you play',
    intro: 'A client’s chess academy, online from start to finish: courses, payments, student accounts and video lessons with puzzles inside them.',
    facts: [['Type', 'Freelance client project'], ['Built with', 'React 18, Vite, Tailwind'], ['Services', 'Sanity, Supabase, Cloudflare R2, Razorpay'], ['Status', 'Live at chesssaga.com']],
    problem: [
      'A recorded chess lesson can’t tell whether the student is thinking or only watching. The academy wanted students to find the move themselves, and to get an answer that fits the move they chose.',
      'The site also had to sell the courses safely. Anything in the browser can be changed by the person using it, including the price and the message that says “payment succeeded”.',
    ],
    role: ['I handled it end to end: design, front end, the learning platform, content structure, payments, launch and upkeep.'],
    steps: [
      ['Buy', 'The server takes the price from the CMS and checks the payment signature. Then it creates the student’s account.'],
      ['Open', 'It checks that the student owns the course, then hands over a video link that expires in an hour.'],
      ['Pause', 'At a chosen second the video stops and a chess board appears. The student has to play a move.'],
      ['Branch', 'The move decides which explanation plays. After that, the lesson carries on from the right second.'],
    ],
    decision: [
      'The branching lives in the CMS, not in the code. For each puzzle the coaches set the position, the moves they expect and the seconds of video that explain each one, so a new interactive lesson doesn’t need a developer.',
      'A wrong move sends the student back to the board, up to five tries, before the explanation plays. Skipping ahead doesn’t work either: the video goes back to the puzzle that hasn’t been answered.',
    ],
    status: [
      'The site and the student area are live. Courses, chapters, lessons, puzzles, news and blogs are all edited in the CMS.',
      'The move matching and pricing rules have automated tests.',
    ],
    demoNote: 'The lesson uses the site’s own rules for matching moves, with a practice position I made and no video. The checkout’s signatures are real HMAC-SHA256 with a demo key. Nothing is sent or paid.',
  },
  {
    slug: 'timeguard',
    name: 'TimeGuard',
    fullName: 'TimeGuard',
    label: 'Released on GitHub',
    task: 'Check a meeting time',
    summary: 'A command-line tool for awkward time problems: time zones, clock changes, leap seconds and log timestamps that run backwards.',
    stack: 'Go, Cobra, IANA time zones, GoReleaser',
    links: [
      { label: 'Download it', href: 'https://github.com/nirakar24/TimeGuard/releases' },
      { label: 'View the code', href: 'https://github.com/nirakar24/TimeGuard' },
    ],
    headline: 'TimeGuard catches times that don’t exist',
    intro: 'When the clocks change, some local times never happen and others happen twice. TimeGuard converts times between places and warns you about the odd ones.',
    facts: [['Type', 'Personal project'], ['Built with', 'Go 1.22'], ['Runs on', 'Windows, macOS and Linux'], ['Status', 'Version 0.1.7 on GitHub']],
    problem: [
      'Twice a year the clocks move in many countries, and on different dates. A weekly call between New York and Kolkata shifts by an hour even though nobody rescheduled it, and a job set for 02:30 might run twice or not at all.',
    ],
    role: ['I wrote the commands and set up the releases, which build for Windows, macOS and Linux from one push.'],
    steps: [
      ['Read', 'Takes a date and time as you’d write it, and the place it belongs to.'],
      ['Look up', 'Finds that place’s clock rules for that exact date.'],
      ['Convert', 'Works out the same moment in the other place.'],
      ['Check', 'Compares the clock just before and just after, to spot a clock change nearby.'],
    ],
    decision: [
      'Every time is tied to a place, such as Europe/Berlin, and never to a fixed offset such as +01:00. An offset is only true for part of the year. A place knows when its clocks change.',
    ],
    status: [
      'You can download it for all three systems. It also checks leap seconds and scans log files for timestamps that jump backwards.',
      'Its clock-change check only looks half an hour either side, so it can miss a change or label it wrongly. The version in this window works it out exactly, and moving that back into the tool is what I’d do next.',
    ],
    demoNote: 'This is TimeGuard’s idea rebuilt for the browser, using your browser’s own time zone data.',
  },
  {
    slug: 'flixio',
    name: 'Flixio',
    fullName: 'Flixio',
    label: 'Full-stack project',
    task: 'Find a similar film',
    summary: 'A film site that recommends what to watch next, by comparing what each film is about.',
    stack: 'Python, Django, scikit-learn, TF-IDF, TMDB API, SQLite',
    links: [],
    headline: 'Flixio suggests films by what they’re about',
    intro: 'Open a film and Flixio finds the ten closest to it in Hindi and English, by comparing their descriptions and genres.',
    facts: [['Type', 'Personal project'], ['Built with', 'Django and scikit-learn'], ['Catalogue', 'About 3,000 films'], ['Built', '2024, updated in 2025']],
    problem: [
      'Many recommendations depend on what other people watched, so a new film, or a new visitor, gets nothing useful. Comparing the films themselves works from the first visit.',
    ],
    role: ['I built all of it: the data collection, the database, the recommendation logic, and the site with accounts, search and wishlists.'],
    steps: [
      ['Collect', 'Films come from the TMDB API, page by page, with their genres, release dates and ratings.'],
      ['Combine', 'Each film’s title, description, genres, popularity and rating become one piece of text.'],
      ['Weigh', 'TF-IDF scores each word. A word that only a few films use counts for more than a common one.'],
      ['Compare', 'Cosine similarity measures how close two films are. The ten closest appear on the film’s page.'],
    ],
    decision: [
      'I compared the films instead of the viewers. It needs no watch history, and every suggestion can be explained, because you can see which words two films share.',
      'It started as a smaller recommender in October 2023, where you typed in a favourite film. Flixio is the version with a full site around it.',
    ],
    status: [
      'I collected about 10,000 films, and the version I kept holds about 3,000. It isn’t hosted at the moment.',
      'It works out every comparison again each time a film’s page opens. Doing that once, when the catalogue changes, is the first thing I’d improve.',
    ],
    demoNote: 'Flixio’s method, running in your browser over 24 films I described for this demo. Popularity and ratings are left out here.',
  },
]

// CyberFeed has a page but no demo: its code isn't public, so the page only describes it.
const cyberfeed: Omit<Project, 'slug' | 'task' | 'demoNote'> & { slug: 'cyberfeed' } = {
  slug: 'cyberfeed',
  name: 'CyberFeed',
  fullName: 'CyberFeed',
  label: 'Team project',
  summary: 'Gathers news of cyber incidents, tags each one by sector and severity, and matches it to known attack techniques.',
  stack: 'Python, Django REST Framework, Flask, spaCy, Llama 3, MITRE ATT&CK, VirusTotal',
  links: [],
  headline: 'CyberFeed tracked cyber incidents as they were reported',
  intro: 'I worked on it with a team. I designed most of the architecture and built most of the back end. The code isn’t public, so this page tells the story instead of offering a demo.',
  facts: [['Type', 'Team project'], ['My role', 'Architecture and back end'], ['Built in', 'December 2024'], ['Sources', 'MITRE ATT&CK and VirusTotal']],
  problem: [
    'News of an attack is spread across blogs, feeds and security sites, and most of it doesn’t say what to do next. The brief was to find cyber threats as they happen, show them in one application and suggest how to deal with them.',
    'It’s the hardest project I’ve worked on, because all of that had to happen on live information.',
  ],
  role: ['I designed most of the architecture and built most of the back end, including the crawler, the attack analyser and the APIs.'],
  steps: [
    ['Find', 'A crawler starts from a few addresses and follows their links, keeping the sites that write about security.'],
    ['Tag', 'An AI model reads each story in the news feeds, keeps the ones about India, and notes who was involved, the sector and the severity.'],
    ['Match', 'The text of an incident is compared with MITRE ATT&CK, a public list of known attack techniques.'],
    ['Check', 'A suspicious file is looked up on VirusTotal by its hash, to see how many security tools call it harmful.'],
  ],
  decision: [
    'The analyser takes its answers from MITRE ATT&CK, not from an AI model’s guess. Each match carries a technique ID, so anyone can look it up and check it.',
    'I also learned what a file hash is on this project. It’s a code that works like a fingerprint, so you can ask whether a file is known to be harmful without opening it.',
  ],
  status: [
    'The matching was simple. It looked for a technique’s name in the text, so a report that used different words could be missed. The version I kept advises on spotting an attack, but not yet on fixing it. Those are the two things I would build next.',
  ],
}

// Everything with its own page, in the order the site lists it.
export const cases = [...projects, cyberfeed]

export const more = [
  { slug: 'creatorsaga', name: 'CreatorSaga', text: 'A client website for a content production agency. It has a booking flow, compressed video, and tracking that loads only after consent. The main pages are plain code to keep them light, and the web development page adds smooth scrolling and scroll animation.', stack: 'HTML, CSS, JavaScript, GSAP, Locomotive Scroll, PHP, Typeform, Meta Pixel, ffmpeg, Vercel', link: { label: 'Visit the live site', href: 'https://thecreatorsaga.com' } },
]

// Dates come from each project's first commit. CyberFeed's is in a local copy, not a public repository.
type Milestone = { month: string; name: string; text: string; learned: string; link?: { label: string; href: string } }
export const journey: { year: number; title: string; text: string; items: Milestone[] }[] = [
  { year: 2022, title: 'Learning to program', text: 'I started on the desktop, with Python and then Java, making things I could open and use.', items: [
    { month: 'March', name: 'Sound', text: 'I love music, and I wanted my first project to be something I could use right away. So I made a player for the songs on my computer. It only had a few, but I really enjoyed coding along to my own music player.', learned: 'How windows, buttons and events fit together.' },
    { month: 'August', name: 'Pixio', text: 'An image editor that can remove a background and read the text in a picture.', learned: 'Treating an image as data I can change, with OpenCV.', link: { label: 'View the code', href: `${GITHUB}/Pixio` } },
  ] },
  { year: 2023, title: 'Moving to the web', text: 'Django came first, then React that summer. By autumn I was building websites for other people.', items: [
    { month: 'April', name: 'Sound Oasis', text: 'The music player idea again, this time as a streaming site with playlists.', learned: 'Databases, file uploads and putting a server online with AWS.' },
    { month: 'October', name: 'Content Saga', text: 'A client’s site for a video content agency, and the first in a run of websites.', learned: 'Page layout, animation and designing for someone else’s business.' },
    { month: 'October', name: 'Movie recommender', text: 'Suggests films by comparing their descriptions. It grew into Flixio the next year.', learned: 'Turning text into numbers a program can compare.', link: { label: 'See what it became', href: '/work/flixio' } },
  ] },
  { year: 2024, title: 'Adding AI and data', text: 'Forecasting and language models went into my projects, hackathons set the deadlines, and I began teaching what I knew.', items: [
    { month: 'February', name: 'Django Essentials', text: 'Material I wrote for students building their first web app.', learned: 'Explaining each step to someone who is new to it.', link: { label: 'View the material', href: `${GITHUB}/learn_Django` } },
    { month: 'April', name: 'Warehouse management API', text: 'Forecasts sales and suggests where to store each product. Runner-up at Logithon, a national-level hackathon.', learned: 'Forecasting with Prophet, and running a language model inside an API.', link: { label: 'View the code', href: `${GITHUB}/Warehouse_Management_System_API` } },
    { month: 'December', name: 'CyberFeed', text: 'My hardest project. The brief was to find cyber threats as they happened and suggest how to deal with them. I designed most of the architecture and built most of the back end: it crawled security sites, looked up suspicious files and matched incidents to known attack techniques.', learned: 'Every file has a hash, a code that works like a fingerprint. Look it up in a threat database and you can see whether the file is known to be harmful.', link: { label: 'Read the case study', href: '/work/cyberfeed' } },
  ] },
  { year: 2025, title: 'Building whole systems', text: 'Projects grew into full applications with a model inside. I finished my degree, and in July I started work as a software engineer.', items: [
    { month: 'February', name: 'InsightSync', text: 'A CRM that predicts which customers are likely to leave. The first version, in Django, couldn’t do everything I wanted, so I rebuilt it with React, TypeScript and Express.', learned: 'Training a model, measuring how often it is right, and knowing when to start again.' },
  ] },
  { year: 2026, title: 'Making tools people can install', text: 'I began publishing what I build, and then moved off the screen and onto a circuit board.', items: [
    { month: 'February', name: 'LogLens', text: 'A Linux log viewer, and my first package on the Arch User Repository.', learned: 'Packaging software so someone else can install it with one command.', link: { label: 'Read the case study', href: '/work/loglens' } },
    { month: 'June', name: 'RepoScope', text: 'Answers questions about a codebase. Published on PyPI.', learned: 'Ranking search results, so an AI model reads only what matters.', link: { label: 'Read the case study', href: '/work/reposcope' } },
    { month: 'September', name: 'Rika', text: 'My first electronics build, a small companion for my desk.', learned: 'Wiring, MicroPython and fitting a program onto a very small computer.', link: { label: 'Read the case study', href: '/work/rika' } },
  ] },
]

export const skills: [string, string][] = [
  ['Languages', 'C#, Python, TypeScript, JavaScript, Java, HTML and CSS'],
  ['Front end', 'React, Next.js, Tailwind, Vite'],
  ['Back end', '.NET, ASP.NET Core, Express, Django, Flask, RabbitMQ'],
  ['AI', 'Search and retrieval, embeddings, Claude, Gemini and OpenAI APIs'],
  ['Data', 'PostgreSQL, MySQL, MongoDB, SQLite'],
  ['Running it', 'Docker, Kubernetes, AWS, IIS, Git'],
  ['Electronics', 'Raspberry Pi Pico, MicroPython, Bluetooth LE, OpenSCAD'],
]
