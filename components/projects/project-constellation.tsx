"use client";

import Link from "next/link";
import { useState } from "react";
import { categories } from "@/lib/data/categories";
import { cn } from "@/lib/utils";
import type { ProjectCategorySlug } from "@/lib/types";

const NODES: {
  slug: ProjectCategorySlug;
  x: number;
  y: number;
  caption: string;
  labelSide: "above" | "below";
}[] = [
  {
    slug: "electrical-engineering",
    x: 18,
    y: 70,
    caption: "circuits, hardware builds",
    labelSide: "below",
  },
  {
    slug: "computational-physics",
    x: 50,
    y: 26,
    caption: "spectra, simulation",
    labelSide: "above",
  },
  {
    slug: "software-engineering",
    x: 82,
    y: 62,
    caption: "IoT, cloud, tooling, AI + ML",
    labelSide: "below",
  },
];

const EDGES: [ProjectCategorySlug, ProjectCategorySlug][] = [
  ["electrical-engineering", "computational-physics"],
  ["computational-physics", "software-engineering"],
  ["software-engineering", "electrical-engineering"],
];

function nodeBySlug(slug: ProjectCategorySlug) {
  return NODES.find((node) => node.slug === slug)!;
}

export function ProjectConstellation() {
  const [active, setActive] = useState<ProjectCategorySlug | null>(null);

  return (
    <div className="relative aspect-[4/5] w-full sm:aspect-[1136/620]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full text-zinc-950 dark:text-zinc-50"
        aria-hidden
      >
        <ellipse
          cx="50"
          cy="50.2"
          rx="44"
          ry="34"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeDasharray="0.7 1.4"
        />
        {EDGES.map(([from, to]) => {
          const a = nodeBySlug(from);
          const b = nodeBySlug(to);
          const lit = active === from || active === to;
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="currentColor"
              strokeOpacity={lit ? 0.85 : 0.38}
              strokeWidth={lit ? 0.45 : 0.28}
              className="transition-[stroke-opacity,stroke-width] duration-300"
            />
          );
        })}
      </svg>

      {NODES.map((node) => {
        const category = categories.find((item) => item.slug === node.slug);
        if (!category) return null;
        const lit = active === node.slug;

        return (
          <Link
            key={node.slug}
            href={`/projects/${node.slug}`}
            className={cn(
              "group absolute flex w-[42%] -translate-x-1/2 flex-col items-center text-center sm:w-[28%]",
              node.labelSide === "above"
                ? "-translate-y-[calc(100%-0.375rem)]"
                : "-translate-y-1.5"
            )}
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
            onMouseEnter={() => setActive(node.slug)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(node.slug)}
            onBlur={() => setActive(null)}
          >
            {node.labelSide === "above" && (
              <span className="mb-3 flex -translate-y-[4px] flex-col gap-1">
                <span className="translate-y-0.5 text-lg font-medium leading-tight tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {category.label}
                </span>
                <span className="translate-y-1.5 font-mono text-[13.5px] tracking-wide text-zinc-800 dark:text-zinc-200">
                  {node.caption}
                </span>
              </span>
            )}
            <span
              className={cn(
                "relative z-10 block h-3 w-3 rounded-full border border-zinc-950 bg-white transition-transform duration-300 dark:border-zinc-50 dark:bg-zinc-950",
                lit && "scale-125 border-accent dark:border-accent"
              )}
            />
            {node.labelSide === "below" && (
              <span className="mt-3 flex flex-col gap-1">
                <span className="text-lg font-medium leading-tight tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {category.label}
                </span>
                <span className="translate-y-0.5 font-mono text-[13.5px] tracking-wide text-zinc-800 dark:text-zinc-200">
                  {node.caption}
                </span>
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
