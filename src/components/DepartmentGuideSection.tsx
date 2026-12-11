import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import readingRoomImg from "../assets/images/humanities_reading_room_1796971166301.jpg";
import { ACADEMIC_CALENDAR, DEPARTMENTS } from "../data/humanitiesData";
import { searchAcademicSources } from "../utils/academicSearch";
import type { CustomSchoolDoc, DepartmentId } from "../types/academic";

interface DepartmentGuideSectionProps {
  selectedDeptId: DepartmentId;
  customDocs: CustomSchoolDoc[];
  onSelectDept: (id: DepartmentId) => void;
  onAskDepartmentQuestion: (question: string, deptId: DepartmentId) => void;
}

export function DepartmentGuideSection({
  selectedDeptId,
  customDocs,
  onSelectDept,
  onAskDepartmentQuestion,
}: DepartmentGuideSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [archiveQuery, setArchiveQuery] = useState("");

  const activeDept =
    DEPARTMENTS.find((dept) => dept.id === selectedDeptId) ?? DEPARTMENTS[0];

  const searchResults = useMemo(() => {
    const trimmed = archiveQuery.trim();
    if (!trimmed) {
      return searchAcademicSources(activeDept.name, activeDept.name, customDocs, 3);
    }
    return searchAcademicSources(trimmed, activeDept.name, customDocs, 4);
  }, [archiveQuery, activeDept.name, customDocs]);

  return (
    <section
      id="majors"
      aria-labelledby="majors-heading"
      className="mx-auto mt-14 max-w-6xl border-t border-slate-200 px-6 pt-12 pb-16"
    >
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-slate-500">
              학과별 기본 안내 · 2026학년도 기준 참고표
            </p>
            <h2
              id="majors-heading"
              className="font-editorial mt-2 text-2xl font-semibold text-slate-900"
            >
              인문대학 전공 이수 및 졸업 요건 요약
            </h2>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-600">
              학과를 선택하면 단일전공·복수전공·부전공 기본 학점 틀과 필수 교과 영역을
              확인할 수 있습니다. 아래 규정 자료 검색으로 원문 기준도 바로 찾아볼 수
              있습니다.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="학과 선택"
            className="mt-6 flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1.5"
          >
            {DEPARTMENTS.map((dept) => {
              const isSelected = dept.id === activeDept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectDept(dept.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {dept.shortName}
                </button>
              );
            })}
          </div>

          <div
            id="graduation"
            className="mt-5 rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1E3A8A]">전공 학사 기준표</p>
                <h3 className="font-editorial mt-1 text-xl font-semibold text-slate-900">
                  {activeDept.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskDepartmentQuestion(activeDept.sampleQuestion, activeDept.id)
                }
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
              >
                이 학과 규정 질문하기
              </button>
            </div>

            <dl
              id="double-major"
              className="mt-5 divide-y divide-slate-100 border-t border-slate-200"
            >
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-xs font-semibold text-slate-500">단일·심화전공</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums">
                  {activeDept.singleMajorCredits}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-xs font-semibold text-slate-500">복수전공 기준</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums">
                  {activeDept.doubleMajorCredits}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-xs font-semibold text-slate-500">부전공 기준</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums">
                  {activeDept.minorCredits}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-xs font-semibold text-slate-500">주요 기초·필수</dt>
                <dd className="text-sm leading-relaxed text-slate-700">
                  {activeDept.coreCourses}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 pt-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="text-xs font-semibold text-slate-500">졸업 인증·논문</dt>
                <dd className="text-sm leading-relaxed text-slate-700">
                  {activeDept.graduationRequirement}
                </dd>
              </div>
            </dl>
          </div>

          {/* Direct Academic Knowledge Search (Works without API key too) */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-editorial text-lg font-semibold text-slate-900">
                학사 규정 자료 직접 검색
              </h3>
              <span className="text-xs text-slate-500">
                표준 학사요람 24건{customDocs.length > 0 ? ` + 내 자료 ${customDocs.length}건` : ""}
              </span>
            </div>

            <div className="relative mt-3">
              <label htmlFor="archive-search-input" className="sr-only">
                학사 규정 키워드 검색
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="archive-search-input"
                type="search"
                value={archiveQuery}
                onChange={(e) => setArchiveQuery(e.target.value)}
                placeholder="키워드 검색 (예: HSK, 재수강, 교직, 답사, DELF, 부전공 전환)"
                className="w-full rounded-lg border border-slate-300 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15"
              />
            </div>

            <div className="mt-4 divide-y divide-slate-100 border-t border-slate-200">
              {searchResults.map((doc) => (
                <div key={`ref-${doc.id}`} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#1E3A8A]">
                        {doc.isCustom ? "내 학교 등록 자료" : doc.departmentName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.sourceLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAskDepartmentQuestion(
                          `${doc.title}에 대해 핵심만 정리해 주세요.`,
                          activeDept.id
                        )
                      }
                      className="text-xs font-semibold text-[#1E3A8A] hover:underline underline-offset-2 whitespace-nowrap shrink-0"
                    >
                      이 규정으로 질문하기
                    </button>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{doc.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{doc.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="aspect-video w-full overflow-hidden bg-slate-100">
              {!imageFailed ? (
                <img
                  src={readingRoomImg}
                  alt="인문대학 학술자료실과 열람실 전경"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
                  <BookOpen className="h-8 w-8 text-slate-400" aria-hidden="true" />
                  <p className="font-editorial mt-2 text-sm font-semibold text-slate-700">
                    인문대학 학술자료실 안내
                  </p>
                </div>
              )}
            </div>
            <figcaption className="border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
              인문대학 전공 자료실 · 학사 요람 및 졸업논문 참고 열람 안내
            </figcaption>
          </figure>

          <div
            id="calendar"
            className="flex-1 rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-editorial text-lg font-semibold text-slate-900">
                2026학년도 주요 학사 일정
              </h3>
              <span className="text-xs text-slate-500">정기 일정 참고</span>
            </div>

            <div className="mt-4 divide-y divide-slate-100 border-t border-slate-200">
              {ACADEMIC_CALENDAR.map((item) => (
                <div
                  key={`${item.period}-${item.title}`}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.category} · {item.note}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                    {item.period}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
