
const steps = [
  {
    number: "01",
    icon: "♧",
    title: "ENTER THE ROOM",
    description: "Create a private room and invite your friends.",
  },
  {
    number: "02",
    icon: "♢",
    title: "UNLOCK THE CLUES",
    description:
      "Discover the movie through actors, scenes, concepts, songs and plot hints.",
  },
  {
    number: "03",
    icon: "♙",
    title: "MAKE YOUR GUESS",
    description:
      "Be quick, think smart and earn points before the round ends.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-to-play"
      className="border-y border-[#38382D] bg-[#151611] py-10"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="mb-1 block text-[9px] uppercase tracking-[0.16em] text-[#D6AD42]">
            How It Works
          </span>

          <h2 className="font-display text-3xl font-semibold text-[#F1EEE5] sm:text-[38px]">
            THE ART OF GUESSING.
          </h2>

          <p className="mt-2 text-xs text-[#96958A]">
            Every clue brings you closer. Every second counts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="flex min-h-[155px] flex-col justify-between gap-5 border border-[#38382D] bg-[#1B1C17] p-5 transition-colors hover:border-[#5A4400]"
            >
              <div className="flex items-center justify-between border-b border-[#38382D] pb-3">
                <span className="font-mono text-xl font-semibold text-[#D6AD42]">
                  {step.number}
                </span>

                <span
                  className="text-xl text-[#B99A50]"
                  aria-hidden="true"
                >
                  {step.icon}
                </span>
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-[#F1EEE5]">
                  {step.title}
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-[#96958A]">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
