import { Badge } from "@/components/ui/badge";
import { Search, Globe, Loader2, CheckCircle } from "lucide-react";
import type { WebSearchOutputResults } from "@/types/chat-types/common";
import { useState, useEffect, useRef } from "react";
import { ToolCallAccordion } from "./tool-call-accordion";

interface EnhancedWebSearchIndicatorProps {
  searchTerm?: string;
  isSearching: boolean;
  results?: WebSearchOutputResults[];
  totalResults?: number;
  hasMoreSearches?: boolean; // New prop to indicate more searches are coming
}

export const EnhancedWebSearchIndicator = ({
  searchTerm,
  isSearching,
  results = [],
  totalResults = 0,
  hasMoreSearches = false,
}: EnhancedWebSearchIndicatorProps) => {
  const [showAll, setShowAll] = useState(false);
  const [showCheckmark, setShowCheckmark] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const wasSearchingRef = useRef(isSearching);

  // Track when search transitions from searching to completed
  useEffect(() => {
    if (wasSearchingRef.current && !isSearching && results.length > 0) {
      // Search just completed
      setJustCompleted(true);
      setShowCheckmark(true);

      // After 2 seconds, hide checkmark
      const timer = setTimeout(() => {
        setShowCheckmark(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
    wasSearchingRef.current = isSearching;
  }, [isSearching, results.length]);

  // Determine which icon to show
  const getIcon = () => {
    if (showCheckmark) {
      return CheckCircle;
    }
    return Globe;
  };

  const Queries = () => {
    return (
      <div className="ml-3 animate-pulse">
        <Badge className="mr-1 mt-1" variant="secondary">
          <Search />
          {searchTerm}
          <Loader2 className="w-3 h-3 ml-1 animate-spin" />
        </Badge>
      </div>
    );
  };

  const QueryResponse = () => {
    // If we're searching and have no results yet, show searching indicator
    if (isSearching && results.length === 0) {
      return (
        <div className="ml-3 animate-pulse">
          <Badge className="mr-1 mt-1 animate-bounce" variant="outline">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Searching...
          </Badge>
        </div>
      );
    }

    const toShow = showAll ? results : results.slice(0, 5);

    return (
      <div className="ml-3 animate-pulse">
        {toShow.map((r) => {
          return (
            <Badge
              className="mr-1 mt-1 hover:cursor-pointer opacity-75 animate-pulse"
              key={r.url}
              onClick={() =>
                window.open(r.url, "_blank", "noopener,noreferrer")
              }
            >
              {r.title}
            </Badge>
          );
        })}

        {/* Show "more results" or "loading more" based on state */}
        {results.length > 5 &&
          (showAll ? (
            <Badge
              className="hover:cursor-pointer"
              onClick={() => setShowAll(false)}
            >
              Show less
            </Badge>
          ) : (
            <Badge
              className="hover:cursor-pointer"
              onClick={() => setShowAll(true)}
            >
              {results.length - 5} more
            </Badge>
          ))}
      </div>
    );
  };

  return (
    <div className="animate-in fade-in slide-in-from-top-2 duration-300 ease-out">
      <div
        className={
          showCheckmark ? "text-green-500 animate-in zoom-in duration-500" : ""
        }
      >
        <ToolCallAccordion title="🔄 Searching the Web..." icon={getIcon()}>
          <div className="ml-2 border-l border-gray-600/50">
            <Queries />
            <QueryResponse />
          </div>
        </ToolCallAccordion>
      </div>
    </div>
  );
};
