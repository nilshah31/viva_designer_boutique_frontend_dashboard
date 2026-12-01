"use client";

import { useEffect, useState } from "react";
import CustomerModal from "./customer";

export interface BlouseTopMeasurements {
  blouseLength?: number;
  kurtaLength?: number;
  upperChest?: number;
  chest?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  sleeveLength?: number;
  mori?: number;
  leftByshape?: number;
  rightByshape?: number;
  kotho?: number;
  gownLength?: number;
  kotiLength?: number;
  shrugLength?: number;
  armhole?: number;
  frontNeckDepth?: number;
  backNeckDepth?: number;
  dartPoint?: number;
}

export interface LehengaPantMeasurements {
  length?: number;
  waist?: number;
  hip?: number;
  thigh?: number;
  knee?: number;
  ankle?: number;
  crotch?: number;
  mori?: number;
}

export interface CustomerMeasurement {
  customerId: number;
  blouseTop?: BlouseTopMeasurements;
  lehengaPant?: LehengaPantMeasurements;
}

interface Props {
  open: boolean;
  customerId: number;
  customerName: string | undefined;
  initialData?: CustomerMeasurement;
  onClose: () => void;
  onSave: (data: CustomerMeasurement) => void;
  isViewMode: boolean;
}

const BLOUSE_FIELDS: (keyof BlouseTopMeasurements)[] = [
  "blouseLength",
  "kurtaLength",
  "upperChest",
  "chest",
  "waist",
  "hip",
  "shoulder",
  "sleeveLength",
  "mori",
  "leftByshape",
  "rightByshape",
  "kotho",
  "gownLength",
  "kotiLength",
  "shrugLength",
  "armhole",
  "frontNeckDepth",
  "backNeckDepth",
  "dartPoint",
];

const LEHENGA_FIELDS: (keyof LehengaPantMeasurements)[] = [
  "length",
  "waist",
  "hip",
  "thigh",
  "knee",
  "ankle",
  "crotch",
  "mori",
];

const BLOUSE_LABELS: Record<keyof BlouseTopMeasurements, string> = {
  blouseLength: "Blouse Length",
  kurtaLength: "Kurta Length",
  upperChest: "Upper Chest",
  chest: "Chest",
  waist: "Waist",
  hip: "Hip",
  shoulder: "Shoulder",
  sleeveLength: "Sleeve Length",
  mori: "Mori",
  leftByshape: "Left Byshape",
  rightByshape: "Right Byshape",
  kotho: "Kotho",
  gownLength: "Gown Length",
  kotiLength: "Koti Length",
  shrugLength: "Shrug Length",
  armhole: "Armhole",
  frontNeckDepth: "Front Neck Depth",
  backNeckDepth: "Back Neck Depth",
  dartPoint: "Dart Point",
};

const LEHENGA_LABELS: Record<keyof LehengaPantMeasurements, string> = {
  length: "Length",
  waist: "Waist",
  hip: "Hip",
  thigh: "Thigh",
  knee: "Knee",
  ankle: "Ankle",
  crotch: "Crotch",
  mori: "Mori",
};

export default function CustomerMeasurementModal({
  open,
  customerId,
  initialData,
  onClose,
  onSave,
  customerName,
  isViewMode,
}: Props) {
  const [activeTab, setActiveTab] = useState<"blouse" | "lehenga">("blouse");

  const [data, setData] = useState<CustomerMeasurement>({
    customerId,
  });

  const [isDirty, setIsDirty] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const loadMeasurements = async () => {
      if (!initialData) {
        const res = await fetch(`/api/measurements?customerId=${customerId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (res.ok) {
          const apiData = await res.json();
          console.log("apiData", apiData.data);
          setData(apiData.data);
        } else {
          setData({
            customerId,
            blouseTop: {},
            lehengaPant: {},
          });
        }
      } else {
        setData(initialData);
      }

      setIsDirty(false);
      setActiveTab("blouse");
    };

    loadMeasurements();
  }, [open, customerId, initialData]);

  const handleClose = () => {
    if (isDirty) setShowWarning(true);
    else onClose();
  };

  const moveToNextInput = (current: HTMLInputElement) => {
    const inputs = Array.from(
      document.querySelectorAll<HTMLInputElement>("[data-measurement-input]"),
    );
    const nextInput = inputs[inputs.indexOf(current) + 1];
    if (nextInput) {
      nextInput.focus();
      nextInput.select();
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Prepare payload - only include non-empty measurements
      const payload: any = {
        customerId,
      };

      // Only include blouseTop if it has any values
      if (data.blouseTop && Object.values(data.blouseTop).some(v => v !== undefined && v !== null && v !== "")) {
        payload.blouseTop = data.blouseTop;
      }

      // Only include lehengaPant if it has any values
      if (data.lehengaPant && Object.values(data.lehengaPant).some(v => v !== undefined && v !== null && v !== "")) {
        payload.lehengaPant = data.lehengaPant;
      }

      const res = await fetch(`/api/measurements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const apiData = await res.json();
        onSave(apiData.data || data);
        setIsDirty(false);
        onClose();
      } else {
        console.error("Failed to save measurements");
      }
    } catch (error) {
      console.error("Error saving measurements:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* MAIN MODAL */}
      <CustomerModal
        open={open}
        title={`Measurements — ${customerName || "Customer"}`}
        onClose={handleClose}
        width="workspace"
        footer={
          <>
            <span className="mr-auto self-center text-xs md:text-sm text-gray-400 hidden sm:block">
              {isDirty ? "Unsaved changes" : "Measurements are up to date"}
            </span>
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="min-h-12 min-w-28 px-5 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading || isViewMode}
              className="min-h-12 min-w-36 px-6 py-3 bg-gold hover:brightness-110 text-black rounded-xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isLoading ? "Saving..." : "Save Measurements"}
            </button>
          </>
        }
      >
        {/* Tabs */}
        <div className="sticky top-[-1.5rem] z-10 -mx-4 md:-mx-7 px-4 md:px-7 pb-4 mb-6 bg-[#141414] border-b border-gray-800">
          <div className="inline-flex w-full sm:w-auto rounded-xl bg-[#090909] border border-gray-700 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("blouse")}
              className={`flex-1 sm:flex-none min-h-11 px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "blouse"
                  ? "bg-gold text-black shadow"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Blouse / Top
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("lehenga")}
              className={`flex-1 sm:flex-none min-h-11 px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "lehenga"
                  ? "bg-gold text-black shadow"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Lehenga / Pant
            </button>
          </div>
        </div>

        {/* BLOUSE TAB */}
        {activeTab === "blouse" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5 pb-2">
            {BLOUSE_FIELDS.map((key) => (
              <div key={key} className="flex flex-col gap-2">
                <label htmlFor={`measurement-${key}`} className="text-sm font-medium text-gray-200">
                  {BLOUSE_LABELS[key]}
                </label>
                <div className="relative">
                  <input
                    id={`measurement-${key}`}
                    data-measurement-input
                    type="number"
                    inputMode="decimal"
                    value={data.blouseTop?.[key] ?? ""}
                    disabled={isViewMode}
                    min="0"
                    max="100"
                    step="0.1"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.0"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        moveToNextInput(e.currentTarget);
                        return;
                      }
                      if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
                    }}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === "") {
                        setIsDirty(true);
                        setData({
                          ...data,
                          blouseTop: { ...data.blouseTop, [key]: undefined },
                        });
                        return;
                      }
                      const numValue = Number(value);
                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                        setIsDirty(true);
                        setData({
                          ...data,
                          blouseTop: { ...data.blouseTop, [key]: numValue },
                        });
                      }
                    }}
                    className="w-full min-h-12 px-4 py-3 pr-12 bg-[#090909] border border-gray-600 rounded-xl text-white text-base font-medium focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 disabled:bg-[#161616] disabled:text-gray-300 disabled:border-gray-700"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-semibold text-gray-500">
                    IN
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LEHENGA TAB */}
        {activeTab === "lehenga" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-5 pb-2">
            {LEHENGA_FIELDS.map((key) => (
              <div key={key} className="flex flex-col gap-2">
                <label htmlFor={`measurement-${key}`} className="text-sm font-medium text-gray-200">
                  {LEHENGA_LABELS[key]}
                </label>
                <div className="relative">
                  <input
                    id={`measurement-${key}`}
                    data-measurement-input
                    type="number"
                    inputMode="decimal"
                    value={data.lehengaPant?.[key] ?? ""}
                    disabled={isViewMode}
                    min="0"
                    max="100"
                    step="0.1"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.0"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        moveToNextInput(e.currentTarget);
                        return;
                      }
                      if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
                    }}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === "") {
                        setIsDirty(true);
                        setData({
                          ...data,
                          lehengaPant: { ...data.lehengaPant, [key]: undefined },
                        });
                        return;
                      }
                      const numValue = Number(value);
                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                        setIsDirty(true);
                        setData({
                          ...data,
                          lehengaPant: { ...data.lehengaPant, [key]: numValue },
                        });
                      }
                    }}
                    className="w-full min-h-12 px-4 py-3 pr-12 bg-[#090909] border border-gray-600 rounded-xl text-white text-base font-medium focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 disabled:bg-[#161616] disabled:text-gray-300 disabled:border-gray-700"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-semibold text-gray-500">
                    IN
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CustomerModal>

      {/* UNSAVED CHANGES WARNING */}
      {showWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1e1e2e] p-6 md:p-8 border border-gray-700">
            <h3 className="text-lg font-semibold text-white">
              You have unsaved changes
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              Closing this window will discard your changes. If you want to keep
              them, click "Cancel" and save your changes.
            </p>
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowWarning(false);
                  onClose();
                }}
                className="flex-1 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors"
              >
                Discard Changes
              </button>
              <button
                onClick={() => setShowWarning(false)}
                className="flex-1 px-4 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
