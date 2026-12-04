'use client';

import React from 'react';

export interface OverlapRange {
  start: number; // in hours (0-24)
  end: number;   // in hours (0-24)
}

interface OverlapDialProps {
  myHour: number;        // 0 - 23.99
  myMinute: number;      // 0 - 59
  offset: number;        // their UTC offset - my UTC offset
  overlapRanges: OverlapRange[];
  isDefaultStatic?: boolean;
  className?: string;
  size?: number;
}

export function OverlapDial({
  myHour,
  myMinute,
  offset,
  overlapRanges,
  className = '',
  size,
}: OverlapDialProps) {
  const cx = 180;
  const cy = 180;
  const outerRadius = 172;
  const innerRadius = 132;
  const fanRadius = 166;
  const outerNumRadius = 146;
  const innerNumRadius = 118;

  // Polar coordinates: angle measured clockwise from 12 o'clock
  const polarToCartesian = (r: number, angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.sin(rad),
      y: cy - r * Math.cos(rad),
    };
  };

  const hourToAngle = (h: number) => (h / 24) * 360;

  const isHourInFan = (h: number) => {
    const normH = ((h % 24) + 24) % 24;
    return overlapRanges.some((range) => {
      if (range.start <= range.end) {
        return normH >= range.start && normH <= range.end;
      } else {
        return normH >= range.start || normH <= range.end;
      }
    });
  };

  // Dynamic Dial Rendering
  const fanPaths: string[] = [];
  overlapRanges.forEach((range) => {
    const startH = range.start;
    const endH = range.end;

    if (startH <= endH) {
      const startAngle = hourToAngle(startH);
      const endAngle = hourToAngle(endH);
      const pStart = polarToCartesian(fanRadius, startAngle);
      const pEnd = polarToCartesian(fanRadius, endAngle);
      const largeArc = endH - startH > 12 ? 1 : 0;
      fanPaths.push(
        `M ${cx} ${cy} L ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} A ${fanRadius} ${fanRadius} 0 ${largeArc} 1 ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)} Z`
      );
    } else {
      const pStart1 = polarToCartesian(fanRadius, hourToAngle(startH));
      const pEnd1 = polarToCartesian(fanRadius, 360);
      fanPaths.push(
        `M ${cx} ${cy} L ${pStart1.x.toFixed(1)} ${pStart1.y.toFixed(1)} A ${fanRadius} ${fanRadius} 0 0 1 ${pEnd1.x.toFixed(1)} ${pEnd1.y.toFixed(1)} Z`
      );

      const pStart2 = polarToCartesian(fanRadius, 0);
      const pEnd2 = polarToCartesian(fanRadius, hourToAngle(endH));
      fanPaths.push(
        `M ${cx} ${cy} L ${pStart2.x.toFixed(1)} ${pStart2.y.toFixed(1)} A ${fanRadius} ${fanRadius} 0 0 1 ${pEnd2.x.toFixed(1)} ${pEnd2.y.toFixed(1)} Z`
      );
    }
  });

  const dividerLines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  overlapRanges.forEach((range) => {
    const hours: number[] = [];
    if (range.start <= range.end) {
      for (let h = Math.floor(range.start); h <= Math.ceil(range.end); h++) {
        hours.push(h);
      }
    } else {
      for (let h = Math.floor(range.start); h <= 24; h++) hours.push(h);
      for (let h = 0; h <= Math.ceil(range.end); h++) hours.push(h);
    }

    const uniqueAngles = Array.from(
      new Set([
        hourToAngle(range.start),
        ...hours.map((h) => hourToAngle(h % 24)),
        hourToAngle(range.end),
      ])
    );

    uniqueAngles.forEach((angle) => {
      const pt = polarToCartesian(fanRadius, angle);
      dividerLines.push({
        x1: cx,
        y1: cy,
        x2: parseFloat(pt.x.toFixed(1)),
        y2: parseFloat(pt.y.toFixed(1)),
      });
    });
  });

  const currentHourBlock = ((Math.floor(myHour) % 24) + 24) % 24;

  // Hour hand: primary bold pink bar stopping cleanly inside inner numbers (r=102)
  // plus a subtle outer rim marker dot at r=168 (outside outer numbers)
  const totalHour = myHour + myMinute / 60;
  const hourAngle = hourToAngle(totalHour);
  const hourTip = polarToCartesian(102, hourAngle);
  const hourTail = polarToCartesian(14, hourAngle + 180);
  const hourRimDot = polarToCartesian(168, hourAngle);

  // Minute hand: distinct thin dark charcoal needle (r=74) inside subtle 15-min dots
  const minAngle = (myMinute / 60) * 360;
  const minTip = polarToCartesian(74, minAngle);
  const minTail = polarToCartesian(10, minAngle + 180);

  return (
    <svg
      viewBox="0 0 360 360"
      role="img"
      aria-label="Overlap dial"
      style={{
        display: 'block',
        width: size ? `${size}px` : undefined,
        height: size ? `${size}px` : undefined,
        maxWidth: size ? '100%' : '350px',
      }}
      className={`aspect-square ${className}`}
    >
      <circle cx={cx} cy={cy} r={outerRadius} fill="#F2F2F2" stroke="#F2F2F2" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={innerRadius} fill="#FFFFFF" stroke="#F2F2F2" strokeWidth="2" />

      {fanPaths.map((d, i) => (
        <path key={`fan-${i}`} d={d} fill="#FFD9F0" />
      ))}

      {dividerLines.map((line, i) => (
        <line
          key={`div-${i}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="#FFB0DE"
          strokeWidth="1"
        />
      ))}

      {/* Subtle 15-minute reference dots for the minute hand */}
      {[0, 90, 180, 270].map((deg) => {
        const pt = polarToCartesian(84, deg);
        return <circle key={`min-tick-${deg}`} cx={pt.x.toFixed(1)} cy={pt.y.toFixed(1)} r="1.7" fill="#D4D4D2" />;
      })}

      {/* Outer numbers (0 - 23: You) */}
      <g
        fontFamily="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="14.5"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {Array.from({ length: 24 }).map((_, h) => {
          const angle = hourToAngle(h + 0.5);
          const pt = polarToCartesian(outerNumRadius, angle);
          const inFan = isHourInFan(h + 0.5);
          const isCurrent = h === currentHourBlock;
          const color = isCurrent ? '#FF2E9F' : inFan ? '#222222' : '#D12A8C';

          return (
            <text
              key={`outer-${h}`}
              x={pt.x.toFixed(1)}
              y={pt.y.toFixed(1)}
              fill={color}
              fontWeight={isCurrent ? '800' : '600'}
              letterSpacing={h >= 10 ? '-0.05em' : '0'}
            >
              {h}
            </text>
          );
        })}
      </g>

      {/* Inner numbers (Contact's local hours) */}
      <g
        fontFamily="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="10.5"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {Array.from({ length: 24 }).map((_, h) => {
          const angle = hourToAngle(h + 0.5);
          const pt = polarToCartesian(innerNumRadius, angle);
          const theirH = ((h + offset) % 24 + 24) % 24;
          const inFan = isHourInFan(h + 0.5);
          const isCurrent = h === currentHourBlock;
          const color = isCurrent ? '#1A1A1A' : inFan ? '#C81E83' : '#555555';

          return (
            <text
              key={`inner-${h}`}
              x={pt.x.toFixed(1)}
              y={pt.y.toFixed(1)}
              fill={color}
              fontWeight={isCurrent ? '800' : '600'}
              letterSpacing={theirH >= 10 ? '-0.05em' : '0'}
            >
              {theirH}
            </text>
          );
        })}
      </g>

      {/* Hour hand: Bold pink pointer stopping cleanly before inner numbers + outer rim marker */}
      <line
        x1={hourTail.x.toFixed(1)}
        y1={hourTail.y.toFixed(1)}
        x2={hourTip.x.toFixed(1)}
        y2={hourTip.y.toFixed(1)}
        stroke="#FF5FBF"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx={hourRimDot.x.toFixed(1)} cy={hourRimDot.y.toFixed(1)} r="3.5" fill="#FF5FBF" />

      {/* Minute hand: Slim dark charcoal needle so hour vs minute is immediately clear */}
      <line
        x1={minTail.x.toFixed(1)}
        y1={minTail.y.toFixed(1)}
        x2={minTip.x.toFixed(1)}
        y2={minTip.y.toFixed(1)}
        stroke="#1A1A1A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Center hub */}
      <circle cx={cx} cy={cy} r="8" fill="#FF5FBF" />
      <circle cx={cx} cy={cy} r="2.8" fill="#FFFFFF" />
    </svg>
  );
}
