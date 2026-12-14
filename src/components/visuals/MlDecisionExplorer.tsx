import React, { useMemo, useState } from 'react';

interface MlDecisionExplorerProps {
  compact?: boolean;
}

const REG_POINTS = [
  { x: 1, y: 2.1 },
  { x: 2, y: 3.4 },
  { x: 3, y: 3.9 },
  { x: 4, y: 5.5 },
  { x: 5, y: 6.2 },
  { x: 6, y: 7.4 },
  { x: 7, y: 8.6 },
  { x: 8, y: 9.2 },
];

const CLASS_A = [
  { x: 1.5, y: 6.5 },
  { x: 2.2, y: 7.8 },
  { x: 3.0, y: 6.2 },
  { x: 3.6, y: 8.1 },
  { x: 2.5, y: 5.4 },
];

const CLASS_B = [
  { x: 5.8, y: 2.4 },
  { x: 6.6, y: 3.8 },
  { x: 7.4, y: 2.1 },
  { x: 8.1, y: 4.0 },
  { x: 6.9, y: 1.5 },
];

export const MlDecisionExplorer: React.FC<MlDecisionExplorerProps> = ({ compact = false }) => {
  const [mode, setMode] = useState<'regression' | 'classification'>('regression');
  const [slopeOffset, setSlopeOffset] = useState(0);

  const width = 520;
  const height = 220;
  const pad = 34;

  const toX = (x: number) => pad + (x / 9.5) * (width - pad * 2);
  const toY = (y: number) => height - pad - (y / 10.5) * (height - pad * 2);

  const mse = useMemo(() => {
    const slope = 1.03 + slopeOffset * 0.12;
    const intercept = 1.08;
    const err = REG_POINTS.reduce((acc, p) => {
      const pred = slope * p.x + intercept;
      return acc + (p.y - pred) ** 2;
    }, 0);
    return (err / REG_POINTS.length).toFixed(3);
  }, [slopeOffset]);

  const currentSlope = 1.03 + slopeOffset * 0.12;
  const currentIntercept = 1.08;

  return (
    <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-semibold text-[#173DA3] dark:text-[#7EA2FF]">
            Interactive Statistical Learning Concept
          </p>
          <h4 className="text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA] mt-0.5">
            {mode === 'regression'
              ? 'Least-Squares Linear Regression & Residual Loss'
              : 'Linear Decision Boundary for Binary Classification'}
          </h4>
        </div>

        {!compact && (
          <div className="flex items-center gap-1 p-1 rounded-[10px] bg-[#F4F6F9] dark:bg-[#0F1B2E] border border-[#DFE4EB] dark:border-[#1F2E46]">
            <button
              type="button"
              onClick={() => setMode('regression')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'regression'
                  ? 'bg-[#0B1F3F] text-white dark:bg-[#1F4FD1]'
                  : 'text-[#5B687A] dark:text-[#96A3B6]'
              }`}
            >
              Regression
            </button>
            <button
              type="button"
              onClick={() => setMode('classification')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'classification'
                  ? 'bg-[#0B1F3F] text-white dark:bg-[#1F4FD1]'
                  : 'text-[#5B687A] dark:text-[#96A3B6]'
              }`}
            >
              Classification
            </button>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden rounded-[10px] bg-[#F4F6F9] dark:bg-[#0F1B2E] border border-[#DFE4EB] dark:border-[#1F2E46] p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Statistical learning visualization"
        >
          <line
            x1={pad}
            y1={pad}
            x2={pad}
            y2={height - pad}
            className="stroke-[#8A95A5] dark:stroke-[#5B687A]"
            strokeWidth="1.2"
          />
          <line
            x1={pad}
            y1={height - pad}
            x2={width - pad}
            y2={height - pad}
            className="stroke-[#8A95A5] dark:stroke-[#5B687A]"
            strokeWidth="1.2"
          />

          {mode === 'regression' ? (
            <>
              {REG_POINTS.map((p, idx) => {
                const predY = currentSlope * p.x + currentIntercept;
                return (
                  <g key={idx}>
                    <line
                      x1={toX(p.x)}
                      y1={toY(p.y)}
                      x2={toX(p.x)}
                      y2={toY(predY)}
                      stroke="#94A3B8"
                      strokeDasharray="3 3"
                      strokeWidth="1.2"
                    />
                    <circle cx={toX(p.x)} cy={toY(p.y)} r="4.5" fill="#F8FAFC" stroke="#1F4FD1" strokeWidth="2" />
                  </g>
                );
              })}
              <line
                x1={toX(0.4)}
                y1={toY(currentSlope * 0.4 + currentIntercept)}
                x2={toX(8.8)}
                y2={toY(currentSlope * 8.8 + currentIntercept)}
                stroke="#1F4FD1"
                strokeWidth="2.5"
              />
            </>
          ) : (
            <>
              <line
                x1={toX(1.2)}
                y1={toY(1.2)}
                x2={toX(8.4)}
                y2={toY(8.4)}
                stroke="#1F4FD1"
                strokeWidth="2.5"
              />
              <line
                x1={toX(0.7)}
                y1={toY(1.9)}
                x2={toX(7.6)}
                y2={toY(8.8)}
                stroke="#B0873A"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1={toX(1.9)}
                y1={toY(0.7)}
                x2={toX(8.8)}
                y2={toY(7.6)}
                stroke="#B0873A"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {CLASS_A.map((p, i) => (
                <circle key={`a-${i}`} cx={toX(p.x)} cy={toY(p.y)} r="5" fill="#1F4FD1" />
              ))}
              {CLASS_B.map((p, i) => (
                <rect
                  key={`b-${i}`}
                  x={toX(p.x) - 4.5}
                  y={toY(p.y) - 4.5}
                  width="9"
                  height="9"
                  rx="2"
                  fill="#B0873A"
                />
              ))}
            </>
          )}
        </svg>
      </div>

      {!compact && mode === 'regression' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="flex-1 min-w-[200px]">
            <div className="flex justify-between text-xs text-[#2A3648] dark:text-[#C9D3E1] mb-1">
              <span>Adjust Slope Perturbation (β₁)</span>
              <span className="font-mono tabular-nums">β₁ = {currentSlope.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3}
              step={0.5}
              value={slopeOffset}
              onChange={(e) => setSlopeOffset(Number(e.target.value))}
              className="w-full accent-[#1F4FD1] cursor-pointer"
            />
          </label>
          <div className="text-right">
            <span className="text-xs text-[#5B687A] dark:text-[#96A3B6] block">Mean Squared Error</span>
            <span className="font-mono text-sm font-semibold text-[#173DA3] dark:text-[#7EA2FF] tabular-nums">
              MSE = {mse}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
