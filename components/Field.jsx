/** A boxed text field whose label floats up on focus, with a gold line that grows from the centre. */
export default function Field({ id, k, label, error, done, hint, step, className = "", ...input }) {
  const describe = [`e-${k}`, hint && `h-${k}`].filter(Boolean).join(" ");
  return (
    <div data-step={step || undefined} className={`grid ${className}`}>
      <div className="relative">
        <input
          id={id} data-k={k} placeholder=" " aria-invalid={error ? true : undefined} aria-describedby={describe}
          className="peer h-[62px] w-full rounded-[3px] border border-edge bg-paper px-4 pt-[22px] pb-1.5 text-base text-ink transition duration-300 ease-soft outline-0 hover:border-wine/60 focus:border-wine focus:bg-white focus:shadow-[0_10px_30px_-14px_#47010b55] aria-invalid:border-alert"
          {...input}
        />
        <label htmlFor={id} className="pointer-events-none absolute top-[19px] left-4 origin-left text-soft transition duration-300 ease-soft peer-focus:-translate-y-[11px] peer-focus:scale-[.78] peer-focus:text-wine peer-[:not(:placeholder-shown)]:-translate-y-[11px] peer-[:not(:placeholder-shown)]:scale-[.78]">
          {label}
        </label>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-gold transition-transform duration-500 ease-soft peer-focus:scale-x-100" />
        <svg aria-hidden viewBox="0 0 20 20" className={`pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 fill-none stroke-gold stroke-[2.2] transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}>
          <path d="M4.5 10.5l3.6 3.6 7.4-8" strokeDasharray="20" strokeDashoffset={done ? 0 : 20} strokeLinecap="round" strokeLinejoin="round" className="transition-[stroke-dashoffset] delay-100 duration-500 ease-soft" />
        </svg>
      </div>
      {hint && <span id={`h-${k}`} className="mt-1.5 text-[13px] text-soft">{hint}</span>}
      <span id={`e-${k}`} className="text-sm font-medium text-alert">{error && <span role="alert" className="mt-1.5 block">{error}</span>}</span>
    </div>
  );
}
