import PosterImage from "./PosterImage";
import { fallbackPoster } from "../data/constants";

export default function ListPosterStrip({ posters, slotCount = 4 }) {
  const isLoading = !posters;
  const slots = isLoading
    ? Array.from({ length: slotCount }, () => "")
    : Array.from({ length: slotCount }, (_, index) => posters[index] || fallbackPoster);

  return (
    <div className="relative flex h-32 w-full overflow-hidden bg-slate-900 sm:h-36">
      {slots.map((src, index) => (
        <div
          className="relative h-full flex-1 overflow-hidden border-l-2 border-slate-950/80 first:border-l-0"
          key={index}
        >
          {isLoading || !src ? (
            <div className="skeleton h-full w-full" />
          ) : (
            <PosterImage
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover duration-700 group-hover/list:scale-110"
              src={src}
              style={{ transitionDelay: `${index * 70}ms` }}
              wrapperClassName="h-full w-full"
            />
          )}
        </div>
      ))}

      {/* Escurece a faixa no hover para o título ganhar destaque. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent opacity-60 transition-opacity duration-500 ease-out group-hover/list:opacity-100"
      />
    </div>
  );
}
