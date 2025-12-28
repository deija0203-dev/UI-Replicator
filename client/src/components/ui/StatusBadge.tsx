import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type StatusType = "DRAFT" | "DITERBITKAN" | "DIBAYAR" | "VOID" | "TERBIT" | "LUNAS" | "BATAL";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status as StatusType;

  const styles: Record<StatusType, string> = {
    DRAFT: "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200",
    DITERBITKAN: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
    TERBIT: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
    DIBAYAR: "bg-green-100 text-green-700 hover:bg-green-200 border-green-200",
    LUNAS: "bg-green-100 text-green-700 hover:bg-green-200 border-green-200",
    VOID: "bg-red-100 text-red-700 hover:bg-red-200 border-red-200",
    BATAL: "bg-red-100 text-red-700 hover:bg-red-200 border-red-200",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium px-2.5 py-0.5 border shadow-sm transition-colors",
        styles[normalizedStatus] || "bg-gray-100 text-gray-700",
        className
      )}
    >
      {status}
    </Badge>
  );
}
