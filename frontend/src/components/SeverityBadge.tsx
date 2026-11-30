
import {
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

import "../styles/severity-badge.css";

export type IssueSeverity =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "info";

interface SeverityBadgeProps {
  severity?: string;
}

const severityConfig: Record<
  IssueSeverity,
  {
    label: string;
    className: string;
    icon: typeof ShieldAlert;
  }
> = {
  critical: {
    label: "Critical",
    className: "severity-critical",
    icon: ShieldAlert,
  },
  high: {
    label: "High",
    className: "severity-high",
    icon: AlertCircle,
  },
  medium: {
    label: "Medium",
    className: "severity-medium",
    icon: AlertTriangle,
  },
  low: {
    label: "Low",
    className: "severity-low",
    icon: Info,
  },
  info: {
    label: "Info",
    className: "severity-info",
    icon: CheckCircle2,
  },
};

function normalizeSeverity(severity?: string): IssueSeverity {
  const normalized = severity?.toLowerCase().trim() || "info";

  const aliases: Record<string, IssueSeverity> = {
    informational: "info",
    notice: "info",
    warning: "medium",
    moderate: "medium",
    severe: "high",
    blocker: "critical",
    fatal: "critical",
  };

  if (normalized in severityConfig) {
    return normalized as IssueSeverity;
  }

  return aliases[normalized] ?? "info";
}

export default function SeverityBadge({
  severity = "info",
}: SeverityBadgeProps) {
  const normalizedValue = normalizeSeverity(severity);
  const config = severityConfig[normalizedValue];
  const SeverityIcon = config.icon;

  return (
    <span
      className={`severity-badge ${config.className}`}
      role="status"
      aria-label={`Severity: ${config.label}`}
    >
      <SeverityIcon size={14} aria-hidden="true" />
      {config.label}
    </span>
  );
}
