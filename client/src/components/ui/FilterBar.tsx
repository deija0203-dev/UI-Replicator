import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  onClearAll?: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Cari...",
  filters = [],
  onClearAll,
}: FilterBarProps) {
  const activeFilters = filters.filter(f => f.value && f.value !== "all");
  const hasActiveFilters = activeFilters.length > 0 || search.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row flex-wrap gap-2">
        <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            className="pl-9"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Select
              key={filter.key}
              value={filter.value}
              onValueChange={filter.onChange}
            >
              <SelectTrigger className="w-full sm:w-[160px]" data-testid={`filter-${filter.key}`}>
                <SelectValue placeholder={filter.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua {filter.label}</SelectItem>
                {filter.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
          {hasActiveFilters && onClearAll && (
            <Button variant="ghost" size="sm" onClick={onClearAll} data-testid="button-clear-filters">
              <X className="h-4 w-4 mr-1" />
              Hapus Filter
            </Button>
          )}
        </div>
      </div>
      
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => {
            const option = filter.options.find(o => o.value === filter.value);
            return (
              <Badge key={filter.key} variant="secondary" className="gap-1">
                {filter.label}: {option?.label || filter.value}
                <button
                  type="button"
                  onClick={() => filter.onChange("all")}
                  className="ml-1 hover:text-destructive"
                  data-testid={`button-clear-filter-${filter.key}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
