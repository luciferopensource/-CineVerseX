import type { Collection, Poll } from "@/lib/types";

/** Development fixtures — sample polls and collections. */
export const polls: Poll[] = [
  {
    id: "poll-friday",
    question: "Friday movie night: what do we start?",
    createdBy: "lucifer",
    createdAt: "2026-11-29T19:00:00+05:30",
    closesAt: "2026-12-11T20:00:00+05:30",
    options: [
      { id: "opt-dune", titleId: "dune-part-two" },
      { id: "opt-past", titleId: "past-lives" },
      { id: "opt-blue", titleId: "blue-eye-samurai" },
    ],
    votes: { lucifer: undefined, arpan: "opt-past", kingsuk: "opt-blue" },
  },
  {
    id: "poll-animation",
    question: "Sunday animation: pick one",
    createdBy: "kingsuk",
    createdAt: "2026-09-14T12:00:00+05:30",
    closesAt: "2026-09-20T20:00:00+05:30",
    options: [
      { id: "opt-spirited", titleId: "spirited-away" },
      { id: "opt-arcane", titleId: "arcane" },
      { id: "opt-blue-eye", titleId: "blue-eye-samurai" },
    ],
    votes: { lucifer: "opt-arcane", arpan: "opt-arcane", kingsuk: "opt-blue-eye" },
  },
  {
    id: "poll-halloween",
    question: "Halloween double bill: the first half",
    createdBy: "arpan",
    createdAt: "2026-10-20T18:00:00+05:30",
    closesAt: "2026-10-31T20:00:00+05:30",
    options: [
      { id: "opt-chernobyl", titleId: "chernobyl" },
      { id: "opt-dark", titleId: "dark" },
      { id: "opt-parasite", titleId: "parasite" },
    ],
    votes: { lucifer: "opt-parasite", arpan: "opt-dark", kingsuk: "opt-parasite" },
  },
];

export const collections: Collection[] = [
  {
    id: "col-loud",
    name: "Loud & Large",
    description: "Films and shows that need the biggest screen in the house and the neighbours’ patience.",
    ownerId: "lucifer",
    titleIds: ["dune-part-two", "oppenheimer", "shogun", "chernobyl"],
    createdAt: "2026-11-19T18:30:00+05:30",
  },
  {
    id: "col-neon",
    name: "Neon & Noir",
    description: "Rain, reflections and bad decisions photographed beautifully.",
    ownerId: "lucifer",
    titleIds: ["blade-runner-2049", "drive-my-car", "dark", "parasite"],
    createdAt: "2026-10-12T21:00:00+05:30",
  },
  {
    id: "col-comfort",
    name: "Comfort Cinema",
    description: "For the nights when nobody can agree and everyone needs to feel fine afterwards.",
    ownerId: "kingsuk",
    titleIds: ["spirited-away", "fleabag", "the-bear", "roma"],
    createdAt: "2026-09-18T20:15:00+05:30",
  },
  {
    id: "col-future",
    name: "Future Classics",
    description: "The ones we will still be quoting when the group chat has moved to a different app.",
    ownerId: "arpan",
    titleIds: ["past-lives", "aftersun", "portrait-of-a-lady-on-fire", "everything-everywhere"],
    createdAt: "2026-11-16T10:00:00+05:30",
  },
];
