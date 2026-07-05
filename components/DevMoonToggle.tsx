"use client";

type DevMoonToggleProps = {
  onEnableFullMoon: () => void;
};

export function DevMoonToggle({ onEnableFullMoon }: DevMoonToggleProps) {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onEnableFullMoon}
      className="fixed bottom-6 right-6 z-50 rounded-full bg-red-600 px-6 py-3 font-bold text-white shadow-2xl transition-all transform hover:scale-105 hover:bg-red-700 active:scale-95"
    >
      🌕 ТЕСТ: ВКЛЮЧИТЬ ПОЛНОЛУНИЕ
    </button>
  );
}
