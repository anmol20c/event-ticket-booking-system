export default function Logo({ className = "" }) {
  return (
    <span className={\`inline-flex items-center gap-2 font-display text-xl font-extrabold \${className}\`}>
      <svg viewBox="0 0 64 64" className="h-7 w-7" aria-hidden="true">
        <path d="M6 20a5 5 0 0 0 0 10v0a5 5 0 0 1 0 10v6h52v-6a5 5 0 0 1 0-10v0a5 5 0 0 0 0-10v-6H6z" fill="#FFC233" />
        <path d="M40 16v32" stroke="#1F1A4D" strokeWidth="3" strokeDasharray="4 4" />
      </svg>
      Stubby
    </span>
  );
}
