import { Star } from "lucide-react";
import PosterImage from "./PosterImage";
import { getGenres } from "../utils/format";

export default function SeriesCard({ onSelect, show }) {
  const rating = show.rating?.average;
  const year = show.premiered ? show.premiered.slice(0, 4) : null;
  const genres = show.genres?.length ? getGenres(show) : null;

  return (
    <article className="group min-w-0">
      <button
        className="block w-full rounded text-left focus:outline-none"
        onClick={() => onSelect(show.id)}
        type="button"
      >
        <div className="relative overflow-hidden rounded border border-slate-700 bg-slate-900 shadow-lg shadow-black/30 transition-[transform,border-color,box-shadow] duration-300 ease-out-expo group-hover:-translate-y-1.5 group-hover:border-brand group-hover:shadow-2xl group-hover:shadow-brand/15 group-focus-visible:-translate-y-1.5 group-focus-visible:border-brand group-active:translate-y-0 group-active:scale-[0.98]">
          <PosterImage
            alt={`Poster for ${show.name}`}
            className="aspect-2/3 w-full object-cover duration-500 group-hover:scale-[1.07]"
            src={show.image?.medium}
            wrapperClassName="aspect-2/3 w-full"
          />

          {/* Cortina escura que sobe no hover para dar contraste ao rodapé. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
          />

          {/* Reflexo diagonal que atravessa o pôster ao passar o mouse. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-18deg] bg-linear-to-r from-transparent via-white/12 to-transparent transition-[left] duration-700 ease-out-expo group-hover:left-[150%]"
          />

          {rating != null && (
            <div className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded bg-slate-950/85 px-1.5 py-1 text-[11px] font-black text-slate-200 shadow-lg shadow-black/40 backdrop-blur-sm transition-transform duration-300 ease-out-back group-hover:scale-110">
              <Star
                aria-hidden="true"
                className="h-3 w-3 text-amber-400 transition-transform duration-500 ease-out-back group-hover:rotate-[72deg]"
                fill="currentColor"
              />
              {rating}
            </div>
          )}

          {genres && (
            <p className="pointer-events-none absolute inset-x-2 bottom-2 translate-y-3 truncate text-[10px] font-black uppercase tracking-[0.14em] text-brand-soft opacity-0 transition-[opacity,transform] duration-300 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100">
              {genres}
            </p>
          )}
        </div>

        <h2 className="mt-2 line-clamp-2 text-xs font-black leading-5 text-slate-100 transition-colors duration-200 group-hover:text-brand-bright sm:text-sm">
          {show.name}
        </h2>
        {year && (
          <p className="mt-0.5 text-[11px] font-bold text-slate-500 transition-colors duration-200 group-hover:text-slate-400">
            {year}
          </p>
        )}
      </button>
    </article>
  );
}
