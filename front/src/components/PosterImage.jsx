import { useEffect, useRef, useState } from "react";
import { fallbackPoster } from "../data/constants";

/**
 * Pôster com carregamento progressivo: enquanto a imagem não chega fica um
 * placeholder pulsando e, quando ela carrega, entra com fade + desfoque
 * saindo de escala. Também carrega sob demanda e cai no pôster padrão
 * quando a URL da API quebra.
 */
export default function PosterImage({
  alt,
  className = "",
  eager = false,
  src,
  wrapperClassName = "",
  ...rest
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src || fallbackPoster);
  const imageRef = useRef(null);

  useEffect(() => {
    setCurrentSrc(src || fallbackPoster);
    setIsLoaded(false);
  }, [src]);

  useEffect(() => {
    // Imagem vinda do cache já está completa antes do onLoad ser ligado.
    if (imageRef.current?.complete) setIsLoaded(true);
  }, [currentSrc]);

  function handleError() {
    if (currentSrc !== fallbackPoster) {
      setCurrentSrc(fallbackPoster);
      return;
    }

    setIsLoaded(true);
  }

  return (
    <span className={`relative block overflow-hidden bg-slate-900 ${wrapperClassName}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-slate-800/70 transition-opacity duration-500 ease-out ${
          isLoaded ? "opacity-0" : "animate-pulse opacity-100"
        }`}
      />
      <img
        alt={alt}
        className={`transition-[opacity,transform,filter] duration-700 ease-out-expo ${
          isLoaded ? "scale-100 opacity-100 blur-0" : "scale-[1.04] opacity-0 blur-md"
        } ${className}`}
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        onError={handleError}
        onLoad={() => setIsLoaded(true)}
        ref={imageRef}
        src={currentSrc}
        {...rest}
      />
    </span>
  );
}
