// Starter data: loaded the first time the app opens.
window.SEED_ACHIEVEMENTS = [
  {
    "id": "finplify",
    "title": "Full-Stack Developer Intern — Finplify Technologies",
    "category": "Internship / Job",
    "date": "",
    "org": "Bengaluru · 6 months",
    "status": "Done",
    "impact": "Built the Eagleton Property Management web app end-to-end (Flask + MongoDB Atlas + single-page frontend), which was then sold. Finplify has facilitated ₹30 Cr+ in investments and reached ₹30 L monthly recurring revenue (per ThePrint).",
    "skills": [
      "Python",
      "Flask",
      "MongoDB Atlas",
      "JavaScript",
      "HTML/CSS",
      "pytest",
      "openpyxl",
      "Git/GitHub"
    ],
    "link": "https://theprint.in/india/trade-finance-esg-intelligence-fractional-investing-meet-the-fintech-startups-emerging-from-conquest-bits-pilani/2991544/",
    "details": "Finplify lets everyday investors buy fractional ownership of high-yield real assets (like property) from ₹10, with monthly rental yields of up to 14% a year. Founded by Ronak Saif and Parth Mahajan; backed through Conquest, BITS Pilani's startup accelerator.\nMy main work: designed and built the Eagleton Property Management website.",
    "todo": "Start and end months; other tasks and the team you worked with",
    "onPortfolio": true,
    "updatedAt": 1
  },
  {
    "id": "eagleton",
    "title": "Eagleton Property Management Website",
    "category": "Project",
    "date": "",
    "org": "Built during the Finplify internship, then sold",
    "status": "Done",
    "impact": "Built a full-stack property management web app and sold it. Single-page frontend, Flask JSON API, MongoDB Atlas, Excel reports, secure sign-in and automated tests.",
    "skills": [
      "HTML",
      "CSS",
      "JavaScript",
      "Python",
      "Flask",
      "Waitress",
      "MongoDB Atlas",
      "pymongo",
      "openpyxl",
      "pytest",
      "python-dotenv",
      "Git/GitHub"
    ],
    "link": "",
    "details": "Frontend: framework-free single-page app in plain HTML/CSS/JS (Fraunces + Inter fonts)\nBackend: Python 3.14 + Flask, served by Waitress\nAPI: one action-based POST /api endpoint taking an action, details and sign-in token, returning JSON\nDatabase: MongoDB Atlas via pymongo\nReports: Excel generation with openpyxl\nAuth: hashed passwords, token sessions stored in the database\nConfig: secrets in .env via python-dotenv\nTesting: pytest against a separate test database",
    "todo": "Features for users; who bought it (if shareable); live URL or screenshots",
    "onPortfolio": true,
    "updatedAt": 2
  },
  {
    "id": "visiosense",
    "title": "VisioSense: AI smart glasses for the visually impaired",
    "category": "Project",
    "date": "",
    "org": "Team lead · 5 members · Social Impact Project",
    "status": "In progress",
    "impact": "Leading a 5-member team building assistive AI glasses in 4 phases: object detection → color recognition → navigation assistance → public transport assistance.",
    "skills": [
      "Team leadership",
      "Computer vision",
      "Object detection",
      "Assistive technology"
    ],
    "link": "",
    "details": "Phase 1: object detection, identifying things around the user\nPhase 2: color recognition\nPhase 3: navigation assistance while walking\nPhase 4: public transport assistance, finding and boarding buses and trains",
    "todo": "Current phase; hardware and AI model; your role as lead; user testing",
    "onPortfolio": true,
    "updatedAt": 3
  },
  {
    "id": "caresip",
    "title": "CareSip: IoT self-refilling hydration system",
    "category": "Project",
    "date": "",
    "org": "Faculty-guided · 4 members",
    "status": "In progress",
    "impact": "An IoT device that lets bedridden and elderly patients drink water on their own: a 1 L bottle refills itself from a 5 L can when it runs low, and the patient sips through a pipe.",
    "skills": [
      "IoT",
      "Embedded systems",
      "Sensors",
      "Automation",
      "Healthcare tech"
    ],
    "link": "",
    "details": "Problem: bedridden or elderly patients often can't get up to drink, so they depend on caregivers and risk dehydration.\nSolution: a level sensor triggers a refill from the 5 L reservoir whenever the 1 L bottle drops below a threshold.",
    "todo": "Hardware used; your role; faculty guide's name; current stage",
    "onPortfolio": true,
    "updatedAt": 4
  },
  {
    "id": "loganalyzer",
    "title": "Server Log Analyzer: Python CLI tool",
    "category": "Project",
    "date": "",
    "org": "Capstone · 2-person team · sole developer",
    "status": "Done",
    "impact": "A zero-dependency Python CLI that turns server logs into 8 reports, including errors by status, top IPs and endpoints, slowest endpoints and brute-force login detection.",
    "skills": [
      "Python",
      "CLI design",
      "Log parsing",
      "Data aggregation",
      "Security detection",
      "Git/GitHub"
    ],
    "link": "",
    "details": "Options: load file (skips bad lines), errors by status (≥ 400), top 5 IPs/endpoints, errors per hour, slowest endpoints by average ms, brute-force detection (5+ failed 401s per IP), time-window filter, report.txt summary.\nLog format: custom, 6 space-separated fields. Next step: Apache/Nginx support with regex.\nI designed and wrote the whole program; my teammate co-presented it at the review.",
    "todo": "GitHub link; date",
    "onPortfolio": true,
    "updatedAt": 5
  },
  {
    "id": "turing",
    "title": "Turing Machine Binary Arithmetic Processor",
    "category": "Hackathon / Competition",
    "date": "2026-12-01",
    "org": "Automata Hackathon · team of 4",
    "status": "Done",
    "impact": "Built a web-based Turing machine that performs 5 binary operations: addition, ripple-carry addition, subtraction, multiplication and division. Result awaiting announcement.",
    "skills": [
      "HTML",
      "CSS",
      "JavaScript",
      "Automata theory",
      "Turing machines",
      "AI-assisted development"
    ],
    "link": "",
    "details": "A tape, a read/write head and states with transition rules, the same model that defines what any computer can compute.\nMy part: built the software (the web app and the Turing machine logic), using AI tools to speed up development.",
    "todo": "Result once announced; number of teams; GitHub or demo link",
    "onPortfolio": true,
    "updatedAt": 6
  },
  {
    "id": "aws",
    "title": "Community Engagement Lead — AWS Student Builder Group",
    "category": "Leadership / Club",
    "date": "",
    "org": "1 semester, 2026",
    "status": "Done",
    "impact": "Engaged around 400 students across 3–4 events in one semester.",
    "skills": [
      "Community building",
      "Event management",
      "Public speaking",
      "Social media",
      "AWS"
    ],
    "link": "",
    "details": "Drove turnout and participation for the group's events, kept members active and promoted the group.",
    "todo": "Event names; member growth",
    "onPortfolio": true,
    "updatedAt": 7
  },
  {
    "id": "wallet",
    "title": "Digital Wallet Application",
    "category": "Project",
    "date": "",
    "org": "Personal project",
    "status": "Done",
    "impact": "A digital wallet app built end to end in Python, frontend and backend.",
    "skills": [
      "Python"
    ],
    "link": "",
    "details": "",
    "todo": "Key features; how auth and transactions work; libraries used; GitHub link",
    "onPortfolio": false,
    "updatedAt": 8
  },
  {
    "id": "queue",
    "title": "Queue Management System",
    "category": "Project",
    "date": "",
    "org": "First project",
    "status": "Done",
    "impact": "My first project, where my web development journey started.",
    "skills": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "link": "",
    "details": "A basic queue and token management system in plain HTML, CSS and JavaScript.",
    "todo": "",
    "onPortfolio": false,
    "updatedAt": 9
  }
];
