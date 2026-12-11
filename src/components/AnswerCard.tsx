import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileSearch,
  Trash2,
} from "lucide-react";
import type { QACardEntry } from "../types/academic";

interface AnswerCardProps {
  entry: QACardEntry;
  onFollowUp: (question: string, department: string) => void;
  onDelete: (id: string) => void;
  onCompareReference: (department: string) => void;
}

export function AnswerCard({
  entry,
  onFollowUp,
  onDelete,
  onCompareReference,
}: AnswerCardProps) {
  const [copied, setCopied] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  const sources = Array.isArray(entry.answer.sources) ? entry.answer.sources : [];

  const handleCopy = async () => {
    const lines = [
      `[${entry.answer.department} · ${entry.answer.category}] ${entry.answer.headline}`,
      `질문: ${entry.question}`,
      "",
      entry.answer.summary,
      "",
      ...entry.answer.keyPoints.map((pt) => `- ${pt.label}: ${pt.value}`),
    ];
    if (entry.answer.cautions.length > 0) {
      lines.push("", "유의사항:", ...entry.answer.cautions.map((c) => `* ${c}`));
    }
    if (sources.length > 0) {
      lines.push(
        "",
        "참고한 학사 근거 자료:",
        ...sources.map((s) => `- ${s.title} (${s.sourceLabel})`)
      );
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 md:p-7 transition-colors duration-150">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <span className="font-semibold text-[#1E3A8A]">{entry.answer.department}</span>
          <span aria-hidden="true">·</span>
          <span>{entry.answer.category}</span>
          {sources.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-800">근거 자료 {sources.length}건 반영</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <time className="font-mono tabular-nums text-slate-400">{entry.createdAt}</time>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onCompareReference(entry.answer.department)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
          >
            <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>기준표 대조</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
            aria-label="답변 내용 복사"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span className="text-emerald-700">복사됨</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>답변 복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
            aria-label="답변 카드 삭제"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>삭제</span>
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-500">
        질문: <span className="text-slate-700">{entry.question}</span>
      </p>

      <h3 className="font-editorial mt-2 text-xl font-semibold leading-snug text-slate-900">
        {entry.answer.headline}
      </h3>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="max-w-prose whitespace-pre-line text-[15px] leading-relaxed text-slate-800">
          {entry.answer.summary}
        </p>
      </div>

      {entry.answer.keyPoints.length > 0 && (
        <div className="mt-6">
          <h4 className="text-xs font-semibold tracking-wide text-slate-500">
            세부 기준 및 안내
          </h4>
          <dl className="mt-2.5 divide-y divide-slate-100 border-y border-slate-200">
            {entry.answer.keyPoints.map((point, index) => (
              <div
                key={`${entry.id}-pt-${index}`}
                className="grid grid-cols-1 gap-1.5 py-3 sm:grid-cols-[160px_1fr] sm:gap-4"
              >
                <dt className="text-sm font-semibold text-slate-700">{point.label}</dt>
                <dd className="text-sm leading-relaxed text-slate-800 tabular-nums">
                  {point.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {sources.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setSourcesExpanded((prev) => !prev)}
            aria-expanded={sourcesExpanded}
            className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-slate-700 hover:text-[#1E3A8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            <span>
              찾아본 학사 근거 자료 ({sources.length}건) — 원문과 비교하기
            </span>
            {sourcesExpanded ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            )}
          </button>

          {!sourcesExpanded ? (
            <p className="mt-1.5 text-xs text-slate-500">
              {sources.map((s) => s.title).join(" · ")}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 border-t border-slate-200">
              {sources.map((src) => (
                <div key={`${entry.id}-src-${src.id}`} className="py-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#1E3A8A]">
                      {src.isCustom ? "내 학교 등록 자료" : src.departmentName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{src.sourceLabel}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {src.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {src.excerpt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {entry.answer.cautions.length > 0 && (
        <div className="mt-5 rounded-lg bg-slate-50 px-4 py-3.5">
          <h4 className="text-xs font-semibold text-slate-700">
            유의사항 및 정확성 확인 안내
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-700">
            {entry.answer.cautions.map((caution, index) => (
              <li key={`${entry.id}-caution-${index}`} className="flex items-start gap-2">
                <span className="mt-0.5 text-slate-400" aria-hidden="true">
                  —
                </span>
                <span>{caution}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 border-t border-slate-200/70 pt-2 text-xs text-slate-500">
            학번·학교별 세부 내규가 다를 수 있으므로,{" "}
            <button
              type="button"
              onClick={() => onCompareReference(entry.answer.department)}
              className="font-semibold text-[#1E3A8A] underline underline-offset-2 hover:text-[#1E40AF]"
            >
              하단 전공 기준표
            </button>{" "}
            및 소속 대학 공식 학사요람과 대조해 확인하세요.
          </p>
        </div>
      )}

      {entry.answer.followUpQuestions.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium text-slate-500">이어서 물어보기</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {entry.answer.followUpQuestions.map((followUp, index) => (
              <button
                key={`${entry.id}-fu-${index}`}
                type="button"
                onClick={() => onFollowUp(followUp, entry.answer.department)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-[#1E3A8A]/40 hover:bg-slate-50 hover:text-[#1E3A8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                <span>{followUp}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
