"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const quantityOptions = [1, 10, 20, 30, 40, 50, 100, 200, 300, 400, 500, 1000, 10000];

type QuantitySelectorProps = {
  label?: string;
  quantity: number;
  onChange: (quantity: number) => void;
  helperText?: string;
  compact?: boolean;
  emphasis?: "default" | "product";
  allowZero?: boolean;
};

type DropdownPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

export function QuantitySelector({
  label = "تعداد",
  quantity,
  onChange,
  helperText,
  compact = false,
  emphasis = "default",
  allowZero = false,
}: QuantitySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [manualValue, setManualValue] = useState(quantity.toString());
  const [portalReady, setPortalReady] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setManualValue(quantity.toString());
  }, [quantity]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target)) {
        return;
      }

      if (dropdownRef.current?.contains(target)) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [label]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const updateDropdownPosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) {
        return;
      }

      const rect = trigger.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const preferredWidth = Math.max(rect.width, compact ? 300 : 340);
      const width = Math.min(preferredWidth, viewportWidth - 16);
      const left = Math.min(Math.max(8, rect.right - width), viewportWidth - width - 8);
      const belowSpace = viewportHeight - rect.bottom - 12;
      const aboveSpace = rect.top - 12;
      const placeBelow = belowSpace >= 220 || belowSpace >= aboveSpace;
      const maxHeight = Math.max(180, Math.min(placeBelow ? belowSpace : aboveSpace, 420));
      const top = placeBelow
        ? rect.bottom + 8
        : Math.max(8, rect.top - maxHeight - 8);

      setDropdownPosition({
        top,
        left,
        width,
        maxHeight,
      });
    };

    updateDropdownPosition();

    window.addEventListener("resize", updateDropdownPosition);
    window.addEventListener("scroll", updateDropdownPosition, true);

    return () => {
      window.removeEventListener("resize", updateDropdownPosition);
      window.removeEventListener("scroll", updateDropdownPosition, true);
    };
  }, [compact, isOpen]);

  const applyManualValue = () => {
    const parsed = Number.parseInt(manualValue, 10);
    const minValue = allowZero ? 0 : 1;
    if (Number.isInteger(parsed) && parsed >= minValue) {
      onChange(parsed);
      setIsOpen(false);
    }
  };

  const decrease = () => onChange(Math.max(allowZero ? 0 : 1, quantity - 1));
  const increase = () => onChange(quantity + 1);

  const dropdownContent =
    portalReady && isOpen && dropdownPosition
      ? createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[10050] rounded-[24px] border border-stone-200 bg-white p-4 shadow-[0_24px_80px_-28px_rgba(15,23,42,0.45)]"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }}
          >
            <div
              className="overflow-y-auto pr-1"
              style={{ maxHeight: dropdownPosition.maxHeight }}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-800">مقادیر پیشنهادی</p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-medium text-stone-500 transition-colors hover:text-stone-700"
                >
                  بستن
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {quantityOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      onChange(option);
                      setIsOpen(false);
                    }}
                    className={`rounded-2xl px-3 py-3 text-sm font-semibold transition-colors ${
                      option === quantity
                        ? "bg-emerald-700 text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {new Intl.NumberFormat("fa-IR").format(option)}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-3">
                <label className="mb-2 block text-sm font-medium text-stone-700">تعداد دلخواه</label>
                <div className="flex gap-2">
                  <input
                  dir="ltr"
                    type="number"
                    min={allowZero ? "0" : "1"}
                    step="1"
                    value={manualValue}
                    onChange={(event) => setManualValue(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        applyManualValue();
                      }
                    }}
                    className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-center text-base font-semibold text-stone-900 focus:border-emerald-600 focus:outline-none"
                    placeholder="مثلاً 75"
                  />
                  <button
                    type="button"
                    onClick={applyManualValue}
                    className="rounded-2xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
                  >
                    ثبت
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div ref={containerRef} className="relative">
        <label className="mb-2 block text-sm font-medium text-stone-700">{label}</label>
        <div
          className={`rounded-[24px] border ${
            emphasis === "product" ? "border-blue-100 bg-slate-50/70 shadow-lg shadow-blue-100/60" : "border-stone-200 bg-white shadow-sm"
          } ${
            compact ? "px-3 py-3" : "px-4 py-4"
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={increase}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl font-bold transition-all ${
                emphasis === "product"
                  ? "border border-emerald-200 bg-white text-emerald-700 shadow-sm hover:bg-emerald-50"
                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
              aria-label="افزایش تعداد"
            >
              +
            </button>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setIsOpen((current) => !current)}
              className={`flex min-h-11 flex-1 items-center justify-between rounded-2xl border px-4 py-3 text-right transition-all ${
                emphasis === "product"
                  ? "border-blue-200 bg-white shadow-[0_0_0_4px_rgba(59,130,246,0.12),0_16px_34px_-18px_rgba(37,99,235,0.55)] hover:border-blue-400 hover:bg-blue-50/70"
                  : "border-stone-200 bg-stone-50 hover:border-emerald-300 hover:bg-emerald-50"
              }`}
            >
              <div>
                <span className="mt-1 block text-lg font-bold text-stone-900">
                  {new Intl.NumberFormat("fa-IR").format(quantity)} عدد
                </span>
              </div>
              <svg
                className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""} ${
                  emphasis === "product" ? "text-blue-600" : "text-stone-500"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <button
              type="button"
              onClick={decrease}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl font-bold transition-all ${
                emphasis === "product"
                  ? "border border-stone-200 bg-white text-stone-700 shadow-sm hover:bg-stone-50"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
              aria-label="کاهش تعداد"
            >
              -
            </button>
          </div>

          {helperText ? <p className="mt-3 text-sm text-stone-500">{helperText}</p> : null}
        </div>
      </div>

      {dropdownContent}
    </>
  );
}
