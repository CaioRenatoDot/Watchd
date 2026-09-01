import useInView from "../hooks/useInView";

const directionClasses = {
  up: "translate-y-8",
  down: "-translate-y-8",
  left: "translate-x-8",
  right: "-translate-x-8",
  none: "scale-[0.98]",
};

/**
 * Revela o conteúdo com um fade + deslocamento assim que ele entra na tela.
 * O atraso escalonado (delay) é o que dá a sensação de cascata nas grades.
 */
export default function Reveal({
  as: Tag = "div",
  children,
  className = "",
  delay = 0,
  direction = "up",
  ...rest
}) {
  const [elementRef, isInView] = useInView();
  const hiddenClassName = directionClasses[direction] || directionClasses.up;

  return (
    <Tag
      className={`transition-[opacity,transform] duration-700 ease-out-expo will-change-[opacity,transform] ${
        isInView ? "translate-x-0 translate-y-0 scale-100 opacity-100" : `opacity-0 ${hiddenClassName}`
      } ${className}`}
      ref={elementRef}
      style={{ transitionDelay: isInView ? `${delay}ms` : "0ms" }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
