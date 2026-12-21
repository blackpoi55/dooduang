import type { Topic } from "@/lib/tarot";

const paths = {
  love: "M24 41C19 37 5 27 5 16a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 11-14 21-19 25ZM10 17q0-5 5-6M31 27l3-5 3 5-3 5Z",
  career: "M5 17q0-4 4-4h30q4 0 4 4v19q0 4-4 4H9q-4 0-4-4ZM16 13V9q0-3 3-3h10q3 0 3 3v4M5 21q19 11 38 0M21 24h6v7h-6Z",
  finance: "M36 24a15 15 0 1 1-30 0 15 15 0 1 1 30 0ZM32 24a11 11 0 1 1-22 0 11 11 0 1 1 22 0ZM21 17l4 7-4 7-4-7ZM31 10q21 14 0 28M37 4v8m-4-4h8",
  health: "M24 39Q4 36 3 18q7 0 13 5M24 39q20-3 21-21-7 0-13 5M24 39Q6 23 24 6q18 17 0 33ZM24 21v18M6 37q7 6 18 2 11 4 18-2",
  general: "M24 4l4 15 14 5-14 4-4 16-4-16-14-4 14-5ZM24 17v14M17 24h14M8 10h8m-4-4v8m20 23h8m-4-4v8M36 8l2 3-2 3-2-3Z",
};

export default function TopicIcon({ topic }: { topic: Topic }) {
  return <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[topic]} /></svg>;
}
