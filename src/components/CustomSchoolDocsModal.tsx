import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { FileText, Plus, Trash2, Upload, X } from "lucide-react";
import type { CustomSchoolDoc } from "../types/academic";

interface CustomSchoolDocsModalProps {
  isOpen: boolean;
  docs: CustomSchoolDoc[];
  onClose: () => void;
  onAddDoc: (title: string, content: string) => void;
  onDeleteDoc: (id: string) => void;
}

export function CustomSchoolDocsModal({
  isOpen,
  docs,
  onClose,
  onAddDoc,
  onDeleteDoc,
}: CustomSchoolDocsModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      setFormError("자료 제목과 학사 규정 내용을 모두 입력해 주세요.");
      return;
    }
    if (docs.length >= 8) {
      setFormError("학사 자료는 최대 8건까지 등록할 수 있습니다.");
      return;
    }

    onAddDoc(trimmedTitle.slice(0, 80), trimmedContent.slice(0, 2500));
    setTitle("");
    setContent("");
    setFormError(null);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 100 * 1024) {
      setFormError("100KB 이하의 텍스트 파일(.txt, .md)만 불러올 수 있습니다.");
      return;
    }

    try {
      const text = await file.text();
      const baseName = file.name.replace(/\.[^.]+$/, "").slice(0, 80);
      setTitle(baseName || "학교 학사 안내 자료");
      setContent(text.slice(0, 2500));
      setFormError(null);
    } catch {
      setFormError("파일을 읽는 중 오류가 발생했습니다.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-docs-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-[#1E3A8A]">맞춤 학사 정보 검색</p>
            <h2
              id="custom-docs-title"
              className="font-editorial mt-1 text-xl font-semibold text-slate-900"
            >
              우리 학교 학사 요람·학과 공지 등록
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              소속 대학 학과의 졸업요건·이수학점 공지를 붙여넣거나 텍스트 파일로 등록하면,
              질문 시 표준 기준보다 우리 학교 규정을 우선 검색해 답변 카드에 반영합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="자료 등록창 닫기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="doc-title-input" className="text-xs font-semibold text-slate-700">
              자료 제목 (예: 2026 사학과 졸업요건 공지)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>텍스트 파일 불러오기 (.txt/.md)</span>
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <input
            id="doc-title-input"
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 국어국문학과 2024학번 이후 졸업논문 안내"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
          />

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="doc-content-input"
                className="text-xs font-semibold text-slate-700"
              >
                학사 규정 내용 (개인정보·비밀번호 제외)
              </label>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {content.length} / 2500
              </span>
            </div>
            <textarea
              id="doc-content-input"
              rows={5}
              maxLength={2500}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="학과 홈페이지의 전공 이수 학점표, 졸업논문 대체 기준, 수강신청 유의사항 등을 그대로 붙여넣으세요."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>학사 자료 추가</span>
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <h3 className="text-xs font-semibold text-slate-700">
            등록된 우리 학교 학사 자료 ({docs.length} / 8건)
          </h3>

          {docs.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              아직 등록한 자료가 없습니다. 자료를 추가하지 않아도 기본 인문대학 표준 학사
              규정 24건에서 근거를 찾아 안내합니다.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
              {docs.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <FileText className="h-4 w-4 shrink-0 text-[#1E3A8A]" aria-hidden="true" />
                      <span className="truncate">{doc.title}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {doc.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDoc(doc.id)}
                    aria-label={`${doc.title} 삭제`}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-red-700 shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
