"use client";

import { motion } from "framer-motion";
import type {
  ArchitectureEdge,
  ArchitectureNode,
} from "@/lib/data/projects";

interface ArchitectureDiagramProps {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  title: string;
  compact?: boolean;
}

/**
 * High-contrast studio architectural topology diagram with animated SVG path drawing
 * and signal-orange highlight nodes.
 */
export function ArchitectureDiagram({
  nodes,
  edges,
  title,
  compact = false,
}: ArchitectureDiagramProps) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const width = 560;
  const height = compact ? 185 : 220;
  const gridId = `arch-grid-${title.replace(/[^a-z0-9]/gi, "").toLowerCase()}-${compact ? "c" : "f"}`;

  const toCoords = (node: ArchitectureNode) => ({
    cx: (node.x / 100) * width,
    cy: (node.y / 100) * height,
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`System architecture diagram for ${title}`}
      className="block h-auto w-full select-none bg-studio-black"
    >
      <defs>
        <pattern
          id={gridId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.2" cy="1.2" r="0.75" fill="#F2F1EC" fillOpacity="0.11" />
        </pattern>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill={`url(#${gridId})`} />

      {/* Orthogonal Edges with crisp stroke reveal */}
      <g fill="none">
        {edges.map((edge, idx) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) return null;

          const start = toCoords(fromNode);
          const end = toCoords(toNode);
          const midX = (start.cx + end.cx) / 2;
          const isAccent = Boolean(fromNode.accent || toNode.accent);

          const pathD =
            Math.abs(start.cy - end.cy) < 4
              ? `M ${start.cx} ${start.cy} L ${end.cx} ${end.cy}`
              : `M ${start.cx} ${start.cy} L ${midX} ${start.cy} L ${midX} ${end.cy} L ${end.cx} ${end.cy}`;

          return (
            <motion.path
              key={`${edge.from}-${edge.to}`}
              d={pathD}
              pathLength={1}
              strokeDasharray="1"
              stroke={isAccent ? "#FF4D00" : "#F2F1EC"}
              strokeOpacity={isAccent ? 0.92 : 0.34}
              strokeWidth={isAccent ? 1.6 : 1.1}
              initial={{ strokeDashoffset: 1, opacity: 0.2 }}
              whileInView={{ strokeDashoffset: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.75,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          );
        })}
      </g>

      {/* Nodes */}
      {nodes.map((node) => {
        const { cx, cy } = toCoords(node);
        const boxW = compact ? 92 : 98;
        const boxH = compact ? 42 : 46;
        const x = cx - boxW / 2;
        const y = cy - boxH / 2;

        return (
          <g key={node.id}>
            <rect
              x={x}
              y={y}
              width={boxW}
              height={boxH}
              rx="6"
              fill={node.accent ? "#1E120D" : "#121215"}
              stroke={node.accent ? "#FF4D00" : "#F2F1EC"}
              strokeOpacity={node.accent ? 0.95 : 0.32}
              strokeWidth={node.accent ? 1.4 : 1}
            />
            <circle
              cx={x + 8}
              cy={y + 8}
              r="2.2"
              fill={node.accent ? "#FF4D00" : "#7D7D85"}
            />
            <text
              x={cx}
              y={cy - 2}
              textAnchor="middle"
              fill={node.accent ? "#FFFFFF" : "#F2F1EC"}
              fontFamily="var(--font-mono), monospace"
              fontSize={compact ? "8.5" : "9"}
              fontWeight="600"
            >
              {node.label}
            </text>
            <text
              x={cx}
              y={cy + 12}
              textAnchor="middle"
              fill={node.accent ? "#FFB08F" : "#7D7D85"}
              fontFamily="var(--font-mono), monospace"
              fontSize="7.2"
            >
              {node.sublabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
