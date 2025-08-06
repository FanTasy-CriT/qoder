import { useState, useRef, useEffect } from "react";
import { cn } from "@/utils/cn";

interface CodeInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export const CodeInput = ({
  length = 6,
  value,
  onChange,
  disabled = false,
  className,
}: CodeInputProps) => {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize refs array
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  // Auto-focus first input on mount
  useEffect(() => {
    if (!disabled && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [disabled]);

  const handleInputChange = (index: number, inputValue: string) => {
    // Only allow digits
    const digit = inputValue.replace(/\D/g, "").slice(-1);

    const newValue = value.split("");
    newValue[index] = digit;

    // Pad with empty strings if needed
    while (newValue.length < length) {
      newValue.push("");
    }

    const updatedValue = newValue.join("");
    onChange(updatedValue);

    // Auto-advance to next input
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      e.preventDefault();

      const newValue = value.split("");

      if (newValue[index]) {
        // Clear current digit
        newValue[index] = "";
      } else if (index > 0) {
        // Move to previous input and clear it
        newValue[index - 1] = "";
        inputRefs.current[index - 1]?.focus();
        setFocusedIndex(index - 1);
      }

      // Pad with empty strings if needed
      while (newValue.length < length) {
        newValue.push("");
      }

      onChange(newValue.join(""));
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handleFocus = (index: number) => {
    setFocusedIndex(index);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    onChange(pastedData.padEnd(length, ""));

    // Focus the next empty input or the last input
    const nextIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
    setFocusedIndex(nextIndex);
  };

  return (
    <div className={cn("flex gap-2 justify-center", className)}>
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[index] || ""}
          onChange={(e) => handleInputChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={() => handleFocus(index)}
          onPaste={handlePaste}
          disabled={disabled}
          className={cn(
            "w-12 h-12 text-center text-lg font-semibold border rounded-lg",
            "border-gray-300 focus:border-gray-400 focus:ring-1 focus:ring-gray-400",
            "focus:outline-none transition-colors",
            disabled && "bg-gray-100 cursor-not-allowed",
            focusedIndex === index &&
              !disabled &&
              "ring-1 ring-gray-400 border-gray-400"
          )}
        />
      ))}
    </div>
  );
};
