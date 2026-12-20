
const features = [
  {
    icon: "groups",
    title: "MULTIPLAYER ROOMS",
    description: "Compete with friends in real-time private rooms.",
  },
  {
    icon: "layers",
    title: "PROGRESSIVE HINTS",
    description: "Discover movies through different categories of clues.",
  },
  {
    icon: "leaderboard",
    title: "LIVE LEADERBOARD",
    description: "Watch the rankings change as players compete.",
  },
  {
    icon: "theaters",
    title: "CINEMATIC EXPERIENCE",
    description: "Enjoy movie posters, actor riddles, scenes and music clues.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 lg:px-8"
    >
      <div className="max-w-2xl">
        <span className="mb-1 block text-[9px] uppercase tracking-[0.16em] text-[#D6AD42]">
          Crafted for Film Lovers
        </span>

        <h2 className="font-display text-3xl font-semibold text-[#F1EEE5] sm:text-[38px]">
          MORE THAN JUST A MOVIE QUIZ.
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <article
            key={feature.title}
            className="flex min-h-[150px] flex-col items-start gap-3 border border-[#38382D] bg-[#1B1C17] p-5 transition-colors hover:border-[#5A4400]"
          >
            <span
              className="material-symbols-outlined text-2xl text-[#D6AD42]"
              aria-hidden="true"
            >
              {feature.icon}
            </span>

            <h3 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#F1EEE5]">
              {feature.title}
            </h3>

            <p className="text-[11px] leading-5 text-[#96958A]">
              {feature.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
