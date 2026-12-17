export default function JudulHalaman({ label, judul, deskripsi, children }) {
  return (
    <div className="relative overflow-hidden bg-stroberi-50">
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-stroberi-100/70" aria-hidden="true" />
      <div className="absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-langit-100/70" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <span className="text-xs font-extrabold tracking-[0.2em] text-stroberi-600">
          {label}
        </span>
        <h1 className="mt-3 text-4xl font-extrabold text-cokelat sm:text-5xl">{judul}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-cokelat-lembut sm:text-lg">
          {deskripsi}
        </p>
        {children && <div className="mt-7">{children}</div>}
      </div>
    </div>
  )
}