export default function Footer({ name, company, abn, address, phone }) {
  return (
    <footer className="mt-16 bg-ink px-4 py-10 pb-24 text-sm text-white/90 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:justify-between">
        <div>
          <p className="text-lg font-bold text-white">{name}</p>
          <p className="mt-1 max-w-xs text-white/70">HVAC parts and refrigeration supplies for licensed trade.</p>
        </div>
        <div className="md:text-right">
          <p className="font-semibold text-white">{company}</p>
          <p>{address}</p>
          <p>{phone}</p>
          <p>ABN {abn}</p>
          <p className="mt-3 text-white/60">© {new Date().getFullYear()} {company}</p>
        </div>
      </div>
    </footer>
  );
}
