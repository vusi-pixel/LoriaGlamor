import Link from "next/link";

const PATH = "M4 1h11v11M15 1 1 15";
/** Arrow that leaves top right and comes back from bottom left when its link or button is hovered. */
export function Arrow({ className = "size-3" }) {
  const svg = "absolute inset-0 size-full fill-none stroke-current stroke-[1.6] transition-transform duration-500 ease-soft";
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-hidden ${className}`}>
      <svg viewBox="0 0 16 16" className={`${svg} in-[:is(a,button):hover]:translate-x-[110%] in-[:is(a,button):hover]:-translate-y-[110%]`}><path d={PATH} /></svg>
      <svg viewBox="0 0 16 16" className={`${svg} -translate-x-[110%] translate-y-[110%] in-[:is(a,button):hover]:translate-x-0 in-[:is(a,button):hover]:translate-y-0`}><path d={PATH} /></svg>
    </span>
  );
}

/** Underlined link with an arrow. Without href it is a button. */
export function ArrowLink({ href, className = "", children, ...rest }) {
  const cls = `label inline-flex min-h-10 shrink-0 items-center justify-between gap-6 border-b border-current font-medium ${className}`;
  return href ? (
    <Link href={href} className={cls} {...rest}>{children}<Arrow /></Link>
  ) : (
    <button type="button" className={cls} {...rest}>{children}<Arrow /></button>
  );
}

export function Button({ href, external, className = "", children, ...rest }) {
  const cls = `inline-flex min-h-[54px] items-center justify-between gap-7 bg-wine px-[22px] text-[13px] font-medium tracking-[.09em] text-cream uppercase transition-colors duration-300 hover:bg-wine-light ${className}`;
  const inside = <>{children}<Arrow className="size-[13px]" /></>;
  if (external) return <a href={href} target="_blank" rel="noopener" className={cls} {...rest}>{inside}</a>;
  return href ? <Link href={href} className={cls} {...rest}>{inside}</Link> : <button className={cls} {...rest}>{inside}</button>;
}

export const Price = ({ children, className = "" }) => (
  <span className={`whitespace-nowrap tabular-nums ${className}`}>{children}</span>
);
