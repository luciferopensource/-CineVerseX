import type { Member, MemberId } from "@/lib/types";

export const members: Member[] = [
  {
    id: "lucifer",
    name: "Lucifer",
    handle: "lucifer",
    role: "owner",
    joinedAt: "2026-01-12",
    bio: "Keeps the canon, breaks the ties, argues about aspect ratios. Sci-fi first, feelings second.",
    avatar: { motif: "halo", bg: "#2a1020", fg: "#ffe8f2", accent: "#ff5fa8", align: "center" },
    favouriteGenres: ["Sci-Fi", "Drama", "Thriller"],
  },
  {
    id: "arpan",
    name: "Arpan",
    handle: "arpan",
    role: "member",
    joinedAt: "2026-01-19",
    bio: "Period dramas, long takes and anything with a staircase. Will happily watch a three-hour film on a Tuesday.",
    avatar: { motif: "arch", bg: "#10202a", fg: "#e8f4ff", accent: "#7ad7f0", align: "center" },
    favouriteGenres: ["History", "Drama", "Mystery"],
  },
  {
    id: "kingsuk",
    name: "Kingsuk",
    handle: "kingsuk",
    role: "member",
    joinedAt: "2026-02-03",
    bio: "Animation first. Keeps a running list of shots that made him rewind. Currently defending the runtime of everything.",
    avatar: { motif: "orbit", bg: "#231a0d", fg: "#fff1cf", accent: "#e8c37a", align: "center" },
    favouriteGenres: ["Animation", "Romance", "Fantasy"],
  },
];

export const currentMemberId: MemberId = "lucifer";

export const memberById = Object.fromEntries(members.map((m) => [m.id, m])) as Record<
  MemberId,
  Member
>;
