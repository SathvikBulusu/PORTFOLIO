/* The work at Moneyview: three areas, told through five pieces of data. work.html tells the rest.
   vs = two times drawn as lines to scale (seconds), count = a number that counts up (with a short form), say = a plain line.
   fig = which drawing the dots make (shape.j0 to shape.j5 in journey.js). */
export const JOBS = [
  { id: "research", area: 0, fig: 0, say: "From weeks to hours.", text: "One study brings back answers from hundreds of people, in their own words. Sorting them by hand took weeks. I built a system that reads every answer, groups it by meaning and hands the team a clear result." },
  { id: "voice", area: 1, fig: 1, count: [45000, "+", "calls made and analysed in three months"], text: "People signed up, then never started. The agents called to ask why, held a real conversation, and every call was analysed for the reason behind it." },
  { id: "cohorts", area: 1, fig: 3, vs: [["25 minutes", "by hand", 1500], ["20 seconds", "now", 20]], text: "The agents also pick who to call. The team sets a few choices once, and the right groups come back ready." },
  { id: "dashboards", area: 2, fig: 5, count: [1000000, "+", "support tickets analysed", "1M+"], text: "Customer support needed to see where the product was letting people down. I showed its head which parts needed attention, and that helped shape a hiring decision." },
  { id: "groups", area: 2, fig: 4, say: "Every discussion in one place.", text: "Group discussions used to live in separate files. Side by side, the team can finally compare them." },
];
export const AREAS = ["AI research automation", "AI voice agents", "Analytical dashboards"];

/* How Sathvik builds products: the four steps, in their own order. Each line is shown as a film subtitle */
export const CRAFT = [
  { title: "Need", text: "I always start with the need: what the problem is, who has it, and what the research says." },
  { title: "Strategy", text: "Then I find the strategy: the best way to solve that problem." },
  { title: "Planning", text: "I plan every part of it before I build." },
  { title: "Implementation", text: "And then I implement it, end to end." },
];
