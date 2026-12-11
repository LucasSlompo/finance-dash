/** Mini-gráfico de linha (sem eixos) para tabelas. Cor indica direção vs. fechamento anterior. */
export function Sparkline({
  values,
  baseline,
  width = 64,
  height = 16,
}: {
  values: number[];
  baseline?: number;
  width?: number;
  height?: number;
}) {
  if (values.length < 2) return <span className="inline-block" style={{ width, height }} />;
  const all = baseline != null ? [...values, baseline] : values;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const x = (i: number) => (i / (values.length - 1)) * width;
  const y = (v: number) => height - 1 - ((v - min) / span) * (height - 2);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const up = values[values.length - 1] >= (baseline ?? values[0]);
  return (
    <svg width={width} height={height} className="inline-block align-middle" aria-hidden>
      {baseline != null && (
        <line
          x1={0}
          x2={width}
          y1={y(baseline)}
          y2={y(baseline)}
          stroke="#444"
          strokeDasharray="2 2"
          strokeWidth={1}
        />
      )}
      <path d={d} fill="none" stroke={up ? "var(--color-up)" : "var(--color-down)"} strokeWidth={1.25} />
    </svg>
  );
}
