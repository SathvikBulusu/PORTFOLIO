/* The work at Moneyview: three areas, each shown through two pieces of data. work.html tells the rest.
   vs = two times drawn as lines to scale (seconds), count = a number that counts up, say = a plain line.
   fig = which drawing the dots make (shape.j0 to shape.j5 in journey.js). */
export const JOBS = [
  { id: "research", area: 0, fig: 0, vs: [["9½ hours", "my first version", 34200], ["8 minutes", "now, same data", 480]], text: "One study brings back hundreds of long answers. This reads every one, groups it by meaning and hands the team a clear result." },
  { id: "cohorts", area: 0, fig: 3, vs: [["25 minutes", "by hand", 1500], ["20 seconds", "now", 20]], text: "Every study starts with picking the right customers. The team sets a few choices once, and the groups come back ready." },
  { id: "voice", area: 1, fig: 1, count: [45000, "+", "calls made"], text: "The agents phone customers, hold a real conversation and write down why each one stayed or left." },
  { id: "transcripts", area: 1, fig: 2, say: "Many names, one problem.", text: "The same problem was written down in many ways, so it looked like many small ones. Join them, and its true size shows." },
  { id: "dashboards", area: 2, fig: 5, count: [633000, "+", "support tickets on one screen"], text: "Each ticket is sorted by AI, so leaders can watch a problem grow or shrink before they decide." },
  { id: "groups", area: 2, fig: 4, say: "Every discussion in one place.", text: "Group discussions used to live in separate files. Side by side, the team can finally compare them." },
];
export const AREAS = ["AI research automation", "AI voice agents", "Analytical dashboards"];

/* How Sathvik builds, end to end. The skills are the ones on the live site */
export const CRAFT = [
  { title: "End to end starts with why.", text: "The problem you hear about is rarely the real one. I keep asking until I find it, then check it against the data.", kit: ["Python", "SQL", "BigQuery", "Pandas", "Statistics"] },
  { title: "Then I give it a mind.", text: "I pick the right model for the job, show it what good looks like and check what it says.", kit: ["Claude", "Gemini", "OpenAI", "Ollama", "Prompt engineering", "Structured outputs"] },
  { title: "Then I give it a face.", text: "A good product should feel obvious the first time you open it.", kit: ["React", "Next.js", "Tailwind CSS", "Node.js", "PostgreSQL"] },
  { title: "Then I go round again.", text: "Real use shows me what I missed. I watch, fix it and make it better.", kit: ["Metabase", "Streamlit", "Git", "GitHub", "Notion"] },
];
