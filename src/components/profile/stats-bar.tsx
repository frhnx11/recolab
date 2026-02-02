import { FileText, Quote, TrendingUp, Award } from "lucide-react";

interface StatsBarProps {
  worksCount: number;
  citedByCount: number;
  hIndex: number | null;
  i10Index: number | null;
}

export function StatsBar({
  worksCount,
  citedByCount,
  hIndex,
  i10Index,
}: StatsBarProps) {
  const stats = [
    {
      label: "Publications",
      value: worksCount.toLocaleString(),
      icon: FileText,
      description: "Total works",
    },
    {
      label: "Citations",
      value: citedByCount.toLocaleString(),
      icon: Quote,
      description: "Times cited",
    },
    {
      label: "h-index",
      value: hIndex?.toString() ?? "-",
      icon: TrendingUp,
      description: "Impact metric",
    },
    {
      label: "i10-index",
      value: i10Index?.toString() ?? "-",
      icon: Award,
      description: "10+ citations",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="group relative bg-white rounded-xl border border-zinc-200/80 p-5 hover:border-zinc-300 hover:shadow-md transition-all duration-200 cursor-default overflow-hidden"
        >
          {/* Subtle background gradient on hover */}
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

          <div className="relative">
            {/* Icon and label row */}
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-zinc-100 group-hover:bg-zinc-200 transition-colors duration-200">
                <stat.icon className="h-4 w-4 text-zinc-600" />
              </div>
              <span className="text-sm font-medium text-zinc-500 group-hover:text-zinc-600 transition-colors">
                {stat.label}
              </span>
            </div>

            {/* Value */}
            <p className="text-3xl font-bold text-zinc-900 tracking-tight">
              {stat.value}
            </p>

            {/* Description */}
            <p className="mt-1 text-xs text-zinc-400 group-hover:text-zinc-500 transition-colors">
              {stat.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
