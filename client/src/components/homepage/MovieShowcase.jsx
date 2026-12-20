
const gallery = [
  {
    src: "/images/image_2.png",
    alt: "Dramatic golden staircase",
    className: "col-start-1 row-span-2",
  },
  {
    src: "/images/image_6.png",
    alt: "Cinematic interior with warm lighting",
    className: "col-start-2 col-span-2 row-start-1",
  },
  {
    src: "/images/image_1.png",
    alt: "Vintage cinema theatre interior",
    className: "col-start-2 col-span-2 row-start-2",
  },
  {
    src: "/images/image_3.png",
    alt: "Dark cinematic alley",
    className: "col-start-4 row-span-2",
  },
  {
    src: "/images/image_4.png",
    alt: "Golden circular artwork above the ocean",
    className: "col-start-5 row-span-2",
  },
];

export default function MovieShowcase({ onPlayNow }) {
  return (
    <section
      id="showcase"
      className="border-y border-[#38382D] bg-[#10110E]/90 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="mb-2 block text-[9px] uppercase tracking-[0.2em] text-[#D6AD42]">
              Curated Catalogue
            </span>

            <h2 className="font-display text-2xl font-semibold uppercase leading-tight text-[#F1EEE5] sm:text-3xl lg:text-4xl">
              From Cult Classics to Blockbusters.
            </h2>
          </div>

          <button
            type="button"
            onClick={onPlayNow}
            className="self-start whitespace-nowrap text-[9px] uppercase tracking-[0.16em] text-[#D6AD42] transition hover:text-[#F1EEE5] sm:self-auto"
          >
            Configure a Round →
          </button>
        </div>

        {/* Desktop editorial gallery */}
        <div className="hidden h-[310px] grid-cols-5 grid-rows-2 gap-2 overflow-hidden md:grid lg:h-[360px]">
          {gallery.map((item) => (
            <div
              key={item.src}
              className={`group relative min-h-0 overflow-hidden border border-[#38382D] bg-[#191A15] ${item.className}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          ))}
        </div>

        {/* Mobile gallery */}
        <div className="grid grid-cols-2 gap-2 md:hidden">
          {gallery.map((item) => (
            <div
              key={item.src}
              className="h-40 overflow-hidden border border-[#38382D] bg-[#191A15]"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
