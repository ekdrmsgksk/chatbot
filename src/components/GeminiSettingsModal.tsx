import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldAlert, X } from "lucide-react";
import type { GeminiKeyStatus } from "../types/academic";

interface GeminiSettingsModalProps {
  isOpen: boolean;
  status: GeminiKeyStatus;
  onClose: () => void;
  onSaveKey: (apiKey: string) => { ok: boolean; error?: string };
  onDeleteKey: () => void;
}

const STATUS_META: Record<
  GeminiKeyStatus,
  { label: string; description: string; toneClass: string }
> = {
  none: {
    label: "키 미입력",
    description: "질문하기를 사용하려면 본인의 Gemini API 키를 입력해 주세요.",
    toneClass: "text-slate-700 bg-slate-100 border-slate-200",
  },
  configured: {
    label: "현재 탭에 임시 저장됨",
    description: "sessionStorage에 보관 중입니다. 질문하기를 눌러 정상 작동을 확인하세요.",
    toneClass: "text-amber-900 bg-amber-50 border-amber-200",
  },
  verified: {
    label: "연결 확인됨",
    description: "Gemini API 호출이 확인되었습니다. 브라우저 탭을 닫으면 키가 삭제됩니다.",
    toneClass: "text-emerald-900 bg-emerald-50 border-emerald-200",
  },
};

export function GeminiSettingsModal({
  isOpen,
  status,
  onClose,
  onSaveKey,
  onDeleteKey,
}: GeminiSettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setApiKeyInput("");
      setShowKey(false);
      setFeedbackError(null);
      setFeedbackSuccess(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const meta = STATUS_META[status];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const candidate = apiKeyInput.trim();
    setApiKeyInput("");
    setFeedbackError(null);
    setFeedbackSuccess(null);

    const res = onSaveKey(candidate);
    if (res.ok) {
      setFeedbackSuccess("Gemini API 키가 현재 브라우저 탭(sessionStorage)에 저장되었습니다.");
    } else {
      setFeedbackError(res.error || "올바른 API 키를 입력해 주세요.");
    }
  };

  const handleDelete = () => {
    setApiKeyInput("");
    setFeedbackError(null);
    onDeleteKey();
    setFeedbackSuccess("sessionStorage에 저장된 API 키를 즉시 삭제했습니다.");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-[#1E3A8A]">정적 웹(GitHub Pages) 모드</p>
            <h2
              id="gemini-modal-title"
              className="font-editorial mt-1 text-xl font-semibold text-slate-900"
            >
              Gemini API 키 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정창 닫기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className={`mt-4 rounded-lg border p-3.5 ${meta.toneClass}`}>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {status === "verified" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>현재 상태: {meta.label}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed">{meta.description}</p>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="font-semibold text-slate-900">
                브라우저 직접 호출 방식 안내 및 보안 유의사항
              </p>
              <p>
                이 앱은 별도 서버 없이 브라우저에서 Gemini API를 직접 호출합니다. 입력한
                키는 <strong>sessionStorage</strong>에만 임시 저장되어 브라우저 탭을
                닫으면 자동으로 사라지지만, 공용 PC에서는 사용 후 반드시 아래{" "}
                <strong>키 삭제</strong> 버튼을 눌러 주세요.
              </p>
              <p>
                GitHub Pages 등 공개 주소에서 사용할 때는 Google AI Studio / Cloud
                콘솔에서 해당 키에 <strong>HTTP 리퍼러(도메인) 제한</strong>을 설정하는
                것을 권장합니다.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Gemini API 키
            </label>
            <div className="relative mt-1.5">
              <input
                id="gemini-api-key-input"
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza... 로 시작하는 본인의 Gemini API 키 입력"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "API 키 숨기기" : "API 키 보기"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {feedbackError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {feedbackError}
            </p>
          )}
          {feedbackSuccess && (
            <p role="status" className="text-xs font-medium text-emerald-700">
              {feedbackSuccess}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap"
            >
              임시 저장 (현재 탭)
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={status === "none"}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
            >
              키 삭제
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
