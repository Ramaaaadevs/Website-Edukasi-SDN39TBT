// Komponen visual SVG/inline-style untuk membantu siswa SD kelas 5-6 memahami pecahan.
// Menggunakan inline style/SVG agar ukuran, garis, dan warna selalu tajam dan kontras
// di dev server maupun build produksi (tidak bergantung pada cache class Tailwind).

const COLOR_MAP = {
  "bg-blue-500": "#2563eb",
  "bg-sky-500": "#0284c7",
  "bg-green-500": "#16a34a",
  "bg-orange-500": "#f97316",
  "bg-red-500": "#dc2626",
  "bg-purple-500": "#7c3aed",
  "bg-teal-500": "#0d9488",
};

function resolveColor(color, fallback = "#2563eb") {
  if (!color) return fallback;
  if (color.startsWith("#") || color.startsWith("rgb")) return color;
  return COLOR_MAP[color] || fallback;
}

export function StackedFraction({ atas, bawah, color = "text-blue-900", size = "md" }) {
  const numStyle =
    size === "lg"
      ? { fontSize: "1.6rem", lineHeight: 1.1 }
      : size === "sm"
        ? { fontSize: "0.95rem", lineHeight: 1.1 }
        : { fontSize: "1.2rem", lineHeight: 1.1 };

  const lineThickness = size === "lg" ? "3px" : "2.5px";

  return (
    <span
      className={`inline-flex flex-col items-center justify-center font-black align-middle mx-1 ${color}`}
      style={{ minWidth: "2rem", padding: "0 0.15rem" }}
    >
      <span
        style={{
          ...numStyle,
          width: "100%",
          textAlign: "center",
          borderBottom: `${lineThickness} solid currentColor`,
          paddingBottom: "3px",
          marginBottom: "3px",
        }}
      >
        {atas}
      </span>
      <span style={{ ...numStyle, width: "100%", textAlign: "center" }}>{bawah}</span>
    </span>
  );
}

export function PizzaFraction({
  total = 4,
  terisi = 1,
  color = "#f97316",
  emptyColor = "#fef3c7",
  size = 128,
  label,
}) {
  const cx = 50;
  const cy = 50;
  const r = 44;

  const slices = Array.from({ length: total }, (_, i) => {
    const startAngle = (i * 2 * Math.PI) / total - Math.PI / 2;
    const endAngle = ((i + 1) * 2 * Math.PI) / total - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return (
      <path
        key={i}
        d={d}
        fill={i < terisi ? color : emptyColor}
        stroke="#1e293b"
        strokeWidth="2.5"
      />
    );
  });

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Pizza ${terisi} dari ${total} bagian`}
      >
        <circle cx={cx} cy={cy} r={r + 2.5} fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.5" />
        {slices}
      </svg>
      {label ? (
        <span className="text-sm font-extrabold text-gray-800">{label}</span>
      ) : (
        <StackedFraction atas={terisi} bawah={total} size="sm" />
      )}
    </div>
  );
}

export function BarFraction({
  total = 5,
  terisi = 1,
  color = "bg-blue-500",
  label,
  crossedFrom = null,
}) {
  const fillHex = resolveColor(color, "#2563eb");

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div
        style={{
          display: "inline-flex",
          gap: "5px",
          padding: "6px",
          backgroundColor: "#ffffff",
          borderRadius: "14px",
          border: "2px solid #94a3b8",
          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.08)",
        }}
      >
        {Array.from({ length: total }, (_, i) => {
          const isFilled = i < terisi;
          const isCrossed = crossedFrom !== null && i >= crossedFrom && i < terisi;

          return (
            <div
              key={i}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: "1.1rem",
                backgroundColor: isCrossed ? "#fecaca" : isFilled ? fillHex : "#e2e8f0",
                border: isCrossed
                  ? "2px solid #dc2626"
                  : isFilled
                    ? "2px solid rgba(0,0,0,0.18)"
                    : "2px solid #cbd5e1",
                color: isCrossed ? "#b91c1c" : "#ffffff",
              }}
            >
              {isCrossed ? "×" : ""}
            </div>
          );
        })}
      </div>
      {label && (
        <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#1e293b" }}>
          {label}
        </span>
      )}
    </div>
  );
}
