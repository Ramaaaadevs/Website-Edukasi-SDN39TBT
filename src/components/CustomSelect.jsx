"use client";

import { useState, useEffect, useRef } from "react";

export default function CustomSelect({
  value,
  options,
  onChange,
  themeColor = "blue",
  compact = false,
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeOption = options.find((opt) => opt.value === value) || options[0];

  const hoverBg =
    themeColor === "blue"
      ? "hover:bg-blue-50 text-blue-900"
      : "hover:bg-orange-50 text-orange-900";
  const activeBg =
    themeColor === "blue" ? "bg-blue-600 text-white" : "bg-orange-500 text-white";
  const openRing =
    themeColor === "blue"
      ? "border-blue-500 ring-2 ring-blue-100"
      : "border-orange-500 ring-2 ring-orange-100";

  return (
    <div className="relative w-full text-left select-none text-gray-800" ref={containerRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full bg-white border-2 rounded-2xl flex items-center justify-between font-bold text-sm md:text-base text-gray-700 shadow-sm hover:shadow transition-colors duration-200 cursor-pointer ${
          compact ? "py-2.5 px-3.5 min-h-11" : "py-3.5 px-4 min-h-12"
        } ${isOpen ? openRing : "border-gray-200"}`}
      >
        <span className="truncate">{activeOption?.label || ""}</span>
        <svg
          className={`h-5 w-5 text-gray-500 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 mt-2 w-full bg-white border border-gray-100 rounded-2xl shadow-xl py-1 overflow-hidden max-h-64 overflow-y-auto"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 text-sm md:text-base font-bold transition-colors cursor-pointer ${
                  isSelected ? activeBg : `text-gray-600 ${hoverBg}`
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
