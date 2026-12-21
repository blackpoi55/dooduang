import Image from "next/image";

export default function HeroCards() {
  return (
    <div className="fan" aria-hidden>
      {[0, 1, 2].map((i) => (
        <Image key={i} src={`/hero-${i}.webp`} width={561} height={935}
          unoptimized loading="eager" alt="" draggable={false} />
      ))}
    </div>
  );
}
