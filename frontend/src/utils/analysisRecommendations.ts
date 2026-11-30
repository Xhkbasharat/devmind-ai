
export interface AnalysisRecommendation {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  action: string;
}

interface AnalysisIssue {
  type?: string;
  severity?: string;
  message?: string;
  description?: string;
  rule?: string;
}

interface RecommendationCategory {
  keywords: RegExp;
  title: string;
  description: string;
  action: string;
  priority: "high" | "medium" | "low";
}

const categories: RecommendationCategory[] = [
  {
    keywords: /security|injection|password|credential|secret|authentication|authorization|sql injection|xss/i,
    title: "Strengthen code security",
    description: "Some findings may indicate security weaknesses or unsafe handling of sensitive data.",
    action: "Review input validation, authentication, authorization, and sensitive-data handling.",
    priority: "high",
  },
  {
    keywords: /performance|slow|inefficient|memory|optimization|resource|time complexity/i,
    title: "Improve performance",
    description: "Some findings suggest opportunities to improve execution efficiency or resource usage.",
    action: "Review expensive operations, unnecessary loops, repeated calculations, and resource usage.",
    priority: "medium",
  },
  {
    keywords: /exception|error handling|try|catch|broad except|unhandled|failure/i,
    title: "Improve error handling",
    description: "Some findings relate to exception handling or potentially unhandled failures.",
    action: "Handle expected exceptions explicitly and provide useful error messages.",
    priority: "medium",
  },
  {
    keywords: /complexity|nesting|long function|large function|maintainability|duplicate code/i,
    title: "Improve code maintainability",
    description: "Some findings suggest that parts of the code could be easier to understand and maintain.",
    action: "Consider smaller functions, reduced nesting, clearer naming, and reusable logic.",
    priority: "medium",
  },
  {
    keywords: /documentation|docstring|comment|missing description/i,
    title: "Improve code documentation",
    description: "Some findings indicate that code documentation may be incomplete.",
    action: "Document important functions, parameters, return values, and complex logic.",
    priority: "low",
  },
];

function normalizeSeverity(severity?: string): string {
  const normalized = severity?.toLowerCase().trim() || "info";

  const aliases: Record<string, string> = {
    informational: "info",
    notice: "info",
    warning: "medium",
    moderate: "medium",
    severe: "high",
    blocker: "critical",
    fatal: "critical",
  };

  return aliases[normalized] ?? normalized;
}

export function generateAnalysisRecommendations(
  issues: AnalysisIssue[]
): AnalysisRecommendation[] {
  const recommendations: AnalysisRecommendation[] = [];

  const counts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  for (const issue of issues) {
    const severity = normalizeSeverity(issue.severity);

    if (severity === "critical") counts.critical++;
    else if (severity === "high") counts.high++;
    else if (severity === "medium") counts.medium++;
    else if (severity === "low") counts.low++;
  }

  if (counts.critical > 0) {
    recommendations.push({
      title: "Resolve critical issues first",
      description: `Your analysis found ${counts.critical} critical issue(s). These may indicate serious defects or security risks.`,
      priority: "high",
      action: "Review and fix every critical finding before deployment.",
    });
  }

  if (counts.high > 0) {
    recommendations.push({
      title: "Address high-severity findings",
      description: `There are ${counts.high} high-severity issue(s) that may affect reliability or maintainability.`,
      priority: "high",
      action: "Inspect the affected code and apply appropriate fixes.",
    });
  }

  if (counts.medium > 0) {
    recommendations.push({
      title: "Improve code quality",
      description: `The analysis identified ${counts.medium} medium-severity issue(s).`,
      priority: "medium",
      action: "Refactor affected sections and review the suggested improvements.",
    });
  }

  if (counts.low > 0) {
    recommendations.push({
      title: "Clean up minor issues",
      description: `The analysis identified ${counts.low} low-severity finding(s).`,
      priority: "low",
      action: "Address these during routine code cleanup.",
    });
  }

  for (const category of categories) {
    const matchingIssues = issues.filter((issue) => {
      const text = [
        issue.type,
        issue.rule,
        issue.message,
        issue.description,
      ]
        .filter(Boolean)
        .join(" ");

      return category.keywords.test(text);
    });

    if (matchingIssues.length > 0) {
      recommendations.push({
        title: category.title,
        description: `${category.description} Related findings: ${matchingIssues.length}.`,
        priority: category.priority,
        action: category.action,
      });
    }
  }

  if (issues.length === 0) {
    recommendations.push({
      title: "Keep up the good work",
      description: "No issues were reported by this analysis.",
      priority: "low",
      action: "Continue following consistent coding and review practices.",
    });
  }

  return recommendations;
}
