const paths = {
  horoscope:
    "M24 4a20 20 0 1 0 0 40 20 20 0 1 0 0-40ZM24 11a13 13 0 1 0 0 26 13 13 0 1 0 0-26ZM24 4v7m0 26v7M4 24h7m26 0h7M10 10l5 5m18 18 5 5m0-28-5 5M15 33l-5 5M28 18a7 7 0 1 0 0 12 8 8 0 0 1 0-12Z",
  numerology: "M9 8h30v32H9ZM15 16l3-2v10m-3 0h6M27 14h5l-4 5q4 0 4 3t-3 3h-3M15 31h6l-6 6h6M27 30v-1a3 3 0 0 1 6 0q0 2-6 8h6",
  siamsi: "M15 18l3 26h12l3-26ZM14 18h20M15 24h18M17 39h14M19 18l-2-14m5 14V3m4 15 1-13m3 13 3-12",
  playing: "M7 12l14-4 7 26-14 4ZM22 7h14q3 0 3 3v28q0 3-3 3H26M14 18q-2 4 2 8 3-5 5-2-1-4-7-6ZM31 17l3 5-3 5-3-5Z",
  love: "M18 36C14 33 4 26 4 18a7 7 0 0 1 14-3 7 7 0 0 1 14 3M30 43c-4-3-12-9-12-15a6 6 0 0 1 12-3 6 6 0 0 1 12 3c0 6-8 12-12 15ZM38 6v6m-3-3h6",
  crystal: "M24 5a15 15 0 1 0 0 30 15 15 0 1 0 0-30ZM13 34l-3 9h28l-3-9M12 38h24M24 13l1.8 5.2L31 20l-5.2 1.8L24 27l-1.8-5.2L17 20l5.2-1.8Z",
  tarot: "M17 6h20q2 0 2 2v28q0 2-2 2H17q-2 0-2-2V8q0-2 2-2ZM15 12l-5 1.5q-2 .6-1.4 2.5l7 24q.6 2 2.6 1.4L29 38M27 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z",
  home: "M6 23 24 7l18 16M11 19v22h26V19M20 41V29h8v12",
};

export type FortuneKey = keyof typeof paths;

export default function FortuneIcon({ name }: { name: FortuneKey }) {
  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
