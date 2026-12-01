"use client";

import { ReactNode, useEffect } from "react";

interface ModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  width?: "sm" | "md" | "lg" | "workspace";
}

export default function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  width = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClass =
    width === "sm"
      ? "max-w-sm"
      : width === "workspace"
      ? "max-w-6xl h-[calc(100dvh-2rem)] md:h-[calc(100dvh-4rem)]"
      : width === "lg"
      ? "max-w-2xl"
      : "max-w-md";

  const isWorkspace = width === "workspace";

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 md:p-8">
      <div
        className={`w-full ${widthClass} bg-[#141414] border border-gray-700 rounded-2xl shadow-2xl overflow-hidden ${
          isWorkspace
            ? "flex flex-col"
            : "p-6 max-h-[90vh] overflow-y-auto"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* HEADER */}
        <div
          className={`flex justify-between items-center ${
            isWorkspace
              ? "shrink-0 border-b border-gray-800 px-5 py-4 md:px-7 md:py-5 bg-[#171717]"
              : "mb-5"
          }`}
        >
          <h2 className="text-xl md:text-2xl font-semibold text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-white/10 text-xl font-semibold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div
          className={
            isWorkspace
              ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-7 md:py-6"
              : undefined
          }
        >
          {children}
        </div>

        {/* FOOTER */}
        {footer && (
          <div
            className={`flex justify-end gap-3 flex-wrap ${
              isWorkspace
                ? "shrink-0 border-t border-gray-800 bg-[#171717] px-4 py-4 md:px-7"
                : "mt-6"
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
