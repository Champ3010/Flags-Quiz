type FlagProps = {
  code: string;
  className?: string;
  title?: string;
};

/**
 * Renders a flag SVG from the flag-icons package as a CSS background.
 * The `fi-${code}` class sets the background-image to the country SVG.
 * We override the base `fi` class's fixed em-width so the flag fills
 * whatever container we put it in.
 */
export function Flag({ code, className = "", title }: FlagProps) {
  return (
    <span
      role="img"
      aria-label={title ?? `Flag: ${code}`}
      title={title}
      className={`fi fi-${code} ${className}`}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
