/**
 * Renders a Font Awesome icon definition (from ../lib/icons) as inline SVG.
 * Replaces @fortawesome/react-fontawesome + svg-core (~100 KB) for the few icons we use.
 * Size with classes (default 1em); decorative unless `title` is given.
 */
export default function Icon({ icon, className = "", spin = false, title }) {
  const [width, height, , , path] = icon.icon;
  const paths = Array.isArray(path) ? path : [path];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`icon ${spin ? "animate-spin" : ""} ${className}`}
      fill="currentColor"
      focusable="false"
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      {paths.map((d) => (
        <path key={d.slice(0, 16)} d={d} />
      ))}
    </svg>
  );
}
