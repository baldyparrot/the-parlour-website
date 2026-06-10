import React from 'react';
import Svg, { Circle, Ellipse, G } from 'react-native-svg';

interface Props {
  size?: number;
}

export default function ICQFlower({ size = 48 }: Props) {
  const r = size / 2;
  const petalW = size * 0.22;
  const petalH = size * 0.38;
  const petalOffset = size * 0.18;
  const centerR = size * 0.18;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Petals at 8 positions */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const cx = r + Math.sin(rad) * petalOffset;
        const cy = r - Math.cos(rad) * petalOffset;
        // alternate between orange and yellow petals
        const fill = i % 2 === 0 ? '#FF6B35' : '#FFD700';
        return (
          <Ellipse
            key={angle}
            cx={cx}
            cy={cy}
            rx={petalW / 2}
            ry={petalH / 2}
            fill={fill}
            opacity={0.92}
            rotation={angle}
            originX={cx}
            originY={cy}
          />
        );
      })}
      {/* Center circle */}
      <Circle cx={r} cy={r} r={centerR} fill="#5CB832" />
      <Circle cx={r} cy={r} r={centerR * 0.55} fill="#7DD94A" />
    </Svg>
  );
}
