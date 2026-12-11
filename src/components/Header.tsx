interface HeaderProps {
  onOpenApiSettings: () => void;
  onQuickTopic: (topic: string) => void;
}

export function Header({ onOpenApiSettings, onQuickTopic }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-editorial text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          인문대학 학사 안내
        </a>

        <nav
          aria-label="주요 학사 메뉴"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
        >
          <a
            href="#majors"
            onClick={() => onQuickTopic("majors")}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            전공 안내
          </a>
          <a
            href="#graduation"
            onClick={() => onQuickTopic("graduation")}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            졸업 요건
          </a>
          <a
            href="#double-major"
            onClick={() => onQuickTopic("double-major")}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            다전공·부전공
          </a>
          <a
            href="#calendar"
            onClick={() => onQuickTopic("calendar")}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            학사 일정
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenApiSettings}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0"
          >
            Gemini API 설정
          </button>
        </div>
      </div>
    </header>
  );
}
