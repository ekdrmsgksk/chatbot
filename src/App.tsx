import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  KeyRound,
  RotateCcw,
  Send,
} from "lucide-react";
import { AnswerCard } from "./components/AnswerCard";
import { CustomSchoolDocsModal } from "./components/CustomSchoolDocsModal";
import { DepartmentGuideSection } from "./components/DepartmentGuideSection";
import { GeminiSettingsModal } from "./components/GeminiSettingsModal";
import { Header } from "./components/Header";
import { DEPARTMENTS, SUGGESTED_QUESTIONS } from "./data/humanitiesData";
import {
  askAcademicQuestionWithGemini,
  clearSessionGeminiKey,
  GeminiClientError,
  getSessionGeminiKey,
  setSessionGeminiKey,
} from "./services/geminiAcademicService";
import type {
  CustomSchoolDoc,
  DepartmentId,
  GeminiKeyStatus,
  QACardEntry,
} from "./types/academic";

const STORAGE_KEY = "humanities_academic_qa_cards_v1";
const CUSTOM_DOCS_STORAGE_KEY = "humanities_custom_school_docs_v1";

function formatCurrentTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function loadSavedCards(): QACardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadCustomDocs(): CustomSchoolDoc[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [selectedDeptId, setSelectedDeptId] = useState<DepartmentId>("common");
  const [questionInput, setQuestionInput] = useState("");
  const [cards, setCards] = useState<QACardEntry[]>(() => loadSavedCards());
  const [customDocs, setCustomDocs] = useState<CustomSchoolDoc[]>(() => loadCustomDocs());
  const [isLoading, setIsLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    question: string;
    deptName: string;
  } | null>(null);

  const [keyStatus, setKeyStatus] = useState<GeminiKeyStatus>(() =>
    getSessionGeminiKey() ? "configured" : "none"
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards.slice(0, 20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DOCS_STORAGE_KEY, JSON.stringify(customDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [customDocs]);

  const activeDept =
    DEPARTMENTS.find((d) => d.id === selectedDeptId) ?? DEPARTMENTS[0];

  const handleSaveGeminiKey = (apiKey: string): { ok: boolean; error?: string } => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      return { ok: false, error: "Gemini API 키를 입력해 주세요." };
    }
    if (trimmed.length < 10 || /\s/.test(trimmed)) {
      return { ok: false, error: "공백 없는 올바른 형식의 Gemini API 키를 입력해 주세요." };
    }
    setSessionGeminiKey(trimmed);
    setKeyStatus("configured");
    setErrorMessage(null);
    return { ok: true };
  };

  const handleDeleteGeminiKey = () => {
    clearSessionGeminiKey();
    setKeyStatus("none");
  };

  const handleAddCustomDoc = (title: string, content: string) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}.${String(now.getDate()).padStart(2, "0")}`;

    setCustomDocs((prev) => [
      {
        id: `CUSTOM-${Date.now().toString(36)}`,
        title,
        content,
        addedAt: dateStr,
      },
      ...prev,
    ]);
  };

  const handleDeleteCustomDoc = (id: string) => {
    setCustomDocs((prev) => prev.filter((d) => d.id !== id));
  };

  const submitQuestion = async (rawQuestion: string, overrideDeptName?: string) => {
    const trimmed = rawQuestion.trim();
    if (isLoading) return;

    if (!trimmed) {
      setErrorMessage("질문 내용을 입력한 뒤 [질문하기]를 눌러 주세요.");
      setLastFailedRequest(null);
      inputRef.current?.focus();
      return;
    }

    if (!getSessionGeminiKey()) {
      setKeyStatus("none");
      setErrorMessage(
        "Gemini API 키가 입력되지 않았습니다. 상단의 [Gemini API 설정]에서 본인의 API 키를 입력한 뒤 질문해 주세요."
      );
      setLastFailedRequest(null);
      setIsSettingsOpen(true);
      return;
    }

    const deptName = overrideDeptName || activeDept.name;

    setIsLoading(true);
    setPendingQuestion(trimmed);
    setErrorMessage(null);
    setLastFailedRequest(null);

    try {
      const historyPayload = cards.slice(0, 2).map((c) => ({
        question: c.question,
        department: c.department,
        headline: c.answer.headline,
        summary: c.answer.summary,
      }));

      const answer = await askAcademicQuestionWithGemini({
        question: trimmed,
        department: deptName,
        history: historyPayload,
        customDocs,
      });

      setKeyStatus("verified");

      const newCard: QACardEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: trimmed,
        department: deptName,
        createdAt: formatCurrentTime(),
        answer,
      };

      setCards((prev) => [newCard, ...prev]);
      setQuestionInput("");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "답변을 생성하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
      setErrorMessage(msg);

      if (err instanceof GeminiClientError) {
        if (err.code === "KEY_REQUIRED" || err.code === "INVALID_KEY") {
          setIsSettingsOpen(true);
        }
        if (err.code !== "KEY_REQUIRED") {
          setLastFailedRequest({ question: trimmed, deptName });
        }
      } else {
        setLastFailedRequest({ question: trimmed, deptName });
      }
    } finally {
      setIsLoading(false);
      setPendingQuestion(null);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(questionInput);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitQuestion(questionInput);
    }
  };

  const handleQuickTopic = (topic: string) => {
    if (topic === "graduation") {
      setQuestionInput(`${activeDept.name} 졸업 요건과 졸업논문 기준을 알려 주세요.`);
    } else if (topic === "double-major") {
      setQuestionInput(`${activeDept.name} 복수전공 및 부전공 이수 학점 기준이 궁금해요.`);
    }
  };

  const handleSelectSuggested = (text: string, deptId: DepartmentId) => {
    setSelectedDeptId(deptId);
    const matchedDept = DEPARTMENTS.find((d) => d.id === deptId)?.name ?? "인문대학 공통";
    setQuestionInput(text);
    void submitQuestion(text, matchedDept);
  };

  const handleFollowUp = (question: string, departmentName: string) => {
    const matched = DEPARTMENTS.find((d) => d.name === departmentName);
    if (matched) {
      setSelectedDeptId(matched.id);
    }
    setQuestionInput(question);
    window.scrollTo({ top: 0, behavior: "smooth" });
    void submitQuestion(question, departmentName);
  };

  const handleCompareReference = (departmentName: string) => {
    const matched = DEPARTMENTS.find(
      (d) =>
        d.name === departmentName ||
        departmentName.includes(d.shortName) ||
        d.shortName.includes(departmentName)
    );
    if (matched) {
      setSelectedDeptId(matched.id);
    }
    document.getElementById("majors")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  };

  const handleClearAll = () => {
    setCards([]);
    setErrorMessage(null);
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header
        onOpenApiSettings={() => setIsSettingsOpen(true)}
        onQuickTopic={handleQuickTopic}
      />

      <main>
        {/* Question Composer & Answer Cards Desk */}
        <section
          aria-labelledby="desk-heading"
          className="mx-auto max-w-4xl px-6 pt-10 pb-8 md:pt-14"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              인문대학 학부 학사 상담 · 학사 규정 검색 기반 안내
            </p>
            <h1
              id="desk-heading"
              className="font-editorial mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              무엇이든 물어보는 인문대 학사 안내 챗봇
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              전공 이수 학점, 복수전공·부전공, 교직이수, 졸업논문 및 어학 인증 기준을
              질문하면 인문대학 학사 근거 자료를 먼저 찾아본 뒤 핵심 내용과 출처를 카드로
              정리해 드립니다.
            </p>
          </div>

          {/* API Key Status & Custom School Docs Strip */}
          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 ${
              keyStatus === "none"
                ? "border-amber-200 bg-amber-50/80"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-start gap-2.5 text-xs font-medium text-slate-800 sm:items-center">
              <KeyRound
                className={`mt-0.5 h-4 w-4 shrink-0 sm:mt-0 ${
                  keyStatus === "none" ? "text-amber-700" : "text-[#1E3A8A]"
                }`}
                aria-hidden="true"
              />
              {keyStatus === "none" ? (
                <span>
                  <strong>Gemini API 키가 입력되지 않았습니다.</strong> 오른쪽{" "}
                  <strong>[Gemini API 설정]</strong>에서 키를 입력하면 질문할 수 있습니다.
                  (브라우저 탭을 닫으면 자동 삭제)
                </span>
              ) : keyStatus === "verified" ? (
                <span>Gemini API 연결 확인됨 · 현재 탭(sessionStorage)에 임시 저장 중</span>
              ) : (
                <span>Gemini API 키 임시 저장됨 · 현재 탭(sessionStorage) 보관 중</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDocsModalOpen(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
              >
                <BookMarked className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
                <span>
                  우리 학교 규정 등록{customDocs.length > 0 ? ` (${customDocs.length})` : ""}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className={`inline-flex min-h-[36px] items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 ${
                  keyStatus === "none"
                    ? "bg-[#1E3A8A] text-white hover:bg-[#1E40AF]"
                    : "border border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-400 hover:bg-slate-100"
                }`}
              >
                Gemini API 설정
              </button>
            </div>
          </div>

          {/* Department Selector + Question Input Box */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                소속 · 관심 학과 선택
              </span>
              <span className="text-xs text-slate-400">
                선택한 학과 규정과 등록 자료를 우선 검색합니다
              </span>
            </div>

            <div
              role="group"
              aria-label="질문 대상 학과"
              className="mt-2.5 flex flex-wrap gap-1.5"
            >
              {DEPARTMENTS.map((dept) => {
                const active = dept.id === selectedDeptId;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedDeptId(dept.id)}
                    aria-pressed={active}
                    className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                      active
                        ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {dept.shortName}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5">
              <label htmlFor="question-input" className="sr-only">
                학사 안내 질문 입력
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <textarea
                  ref={inputRef}
                  id="question-input"
                  rows={2}
                  maxLength={600}
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder={`예: ${activeDept.name} 졸업 이수 학점과 복수전공 요건이 궁금해요`}
                  disabled={isLoading}
                  className="min-h-[56px] w-full resize-none rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 disabled:bg-slate-50 disabled:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isLoading ? "자료 검색·작성 중" : "질문하기"}</span>
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>Enter 키로 바로 질문 · Shift+Enter로 줄바꿈</span>
                <span className="font-mono tabular-nums">{questionInput.length} / 600</span>
              </div>
            </form>

            {/* Quick Suggested Questions */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500">자주 묻는 학사 질문</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSelectSuggested(item.text, item.departmentId)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-[#1E3A8A]/40 hover:bg-white hover:text-[#1E3A8A] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                  >
                    <span>{item.text}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-red-200 bg-red-50/70 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-red-900">
                    안내 답변을 가져오지 못했습니다
                  </p>
                  <p className="mt-1 text-sm text-red-800">{errorMessage}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                >
                  Gemini API 설정
                </button>
                {lastFailedRequest && (
                  <button
                    type="button"
                    onClick={() =>
                      void submitQuestion(
                        lastFailedRequest.question,
                        lastFailedRequest.deptName
                      )
                    }
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>다시 시도</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Answer Cards Feed */}
          <div className="mt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-editorial text-lg font-semibold text-slate-900">
                답변 카드
                {cards.length > 0 && (
                  <span className="ml-2 font-mono text-sm font-normal text-slate-500 tabular-nums">
                    ({cards.length}건)
                  </span>
                )}
              </h2>
              {cards.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-800 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>카드 기록 비우기</span>
                </button>
              )}
            </div>

            <div className="mt-4 space-y-5">
              {isLoading && (
                <div
                  aria-live="polite"
                  className="rounded-xl border border-slate-200 bg-white p-6 md:p-7"
                >
                  <p className="text-xs font-medium text-[#1E3A8A]">
                    {activeDept.name} · 학사 근거 자료 검색 및 답변 카드 작성 중
                  </p>
                  {pendingQuestion && (
                    <p className="mt-2 text-sm text-slate-600">
                      질문: {pendingQuestion}
                    </p>
                  )}
                  <div className="mt-4 space-y-2.5">
                    <div className="h-5 w-2/3 rounded bg-slate-100" />
                    <div className="h-4 w-full rounded bg-slate-100" />
                    <div className="h-4 w-5/6 rounded bg-slate-100" />
                  </div>
                </div>
              )}

              {cards.length === 0 && !isLoading ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 px-6 py-10 text-center">
                  <p className="font-editorial text-base font-semibold text-slate-800">
                    아직 질문한 학사 안내 카드가 없습니다
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                    상단의 <strong>Gemini API 설정</strong>에 본인 키를 입력한 뒤 질문하면,
                    학사 자료집에서 근거를 찾아 답변 카드로 정리해 드립니다. 키 없이도 아래{" "}
                    <a
                      href="#majors"
                      className="font-semibold text-[#1E3A8A] underline underline-offset-2"
                    >
                      학사 규정 자료 직접 검색
                    </a>
                    을 바로 이용할 수 있습니다.
                  </p>
                </div>
              ) : (
                cards.map((entry) => (
                  <AnswerCard
                    key={entry.id}
                    entry={entry}
                    onFollowUp={handleFollowUp}
                    onDelete={handleDeleteCard}
                    onCompareReference={handleCompareReference}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Reference Guides, Direct Search & Calendar */}
        <DepartmentGuideSection
          selectedDeptId={selectedDeptId}
          customDocs={customDocs}
          onSelectDept={setSelectedDeptId}
          onAskDepartmentQuestion={(question, deptId) => {
            setSelectedDeptId(deptId);
            const deptName =
              DEPARTMENTS.find((d) => d.id === deptId)?.name ?? "인문대학 공통";
            setQuestionInput(question);
            window.scrollTo({ top: 0, behavior: "smooth" });
            void submitQuestion(question, deptName);
          }}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-6 py-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>인문대학 학사 안내 데스크 · 정적 웹(GitHub Pages) 지원 버전</p>
          <p>최종 졸업 사정 및 개인별 인정 학점은 소속 학과 사무실·학사포털 기준을 확인하세요.</p>
        </div>
      </footer>

      <GeminiSettingsModal
        isOpen={isSettingsOpen}
        status={keyStatus}
        onClose={() => setIsSettingsOpen(false)}
        onSaveKey={handleSaveGeminiKey}
        onDeleteKey={handleDeleteGeminiKey}
      />

      <CustomSchoolDocsModal
        isOpen={isDocsModalOpen}
        docs={customDocs}
        onClose={() => setIsDocsModalOpen(false)}
        onAddDoc={handleAddCustomDoc}
        onDeleteDoc={handleDeleteCustomDoc}
      />
    </div>
  );
}
