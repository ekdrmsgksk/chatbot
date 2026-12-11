import { ACADEMIC_KNOWLEDGE_DOCS } from "../data/academicKnowledgeBase.ts";
import type { CustomSchoolDoc, RetrievedSource } from "../types/academic.ts";

const STOP_WORDS = new Set([
  "무엇",
  "어떻게",
  "알려",
  "주세요",
  "궁금",
  "있나요",
  "인가요",
  "되나요",
  "해야",
  "하나요",
  "관련",
  "대해",
  "기준",
  "안내",
  "문의",
  "질문",
  "학생",
  "인문대",
  "인문대학",
  "전공",
  "학과",
]);

function tokenizeQuery(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s]/g, " ")
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean);
  const tokens = new Set<string>();

  for (const w of words) {
    // Strip common Korean particles/endings for basic stemming
    const stripped = w.replace(
      /(은|는|이|가|을|를|에|에서|으로|로|과|와|의|도|만|부터|까지|이나|나|인가|인지|까요|어요|아요|입니다|세요)$/g,
      ""
    );
    if (w.length >= 2 && !STOP_WORDS.has(w)) tokens.add(w);
    if (stripped.length >= 2 && !STOP_WORDS.has(stripped)) tokens.add(stripped);

    // Add 2-char Korean bigrams for compound words like "졸업논문", "복수전공"
    if (stripped.length >= 4 && /^[가-힣]+$/.test(stripped)) {
      for (let i = 0; i <= stripped.length - 2; i += 2) {
        const chunk = stripped.slice(i, i + 2);
        if (!STOP_WORDS.has(chunk)) tokens.add(chunk);
      }
    }
  }

  return Array.from(tokens);
}

function chunkCustomDoc(doc: CustomSchoolDoc): Array<{
  id: string;
  title: string;
  excerpt: string;
}> {
  const text = doc.content.trim();
  if (!text) return [];
  const maxChunk = 550;
  if (text.length <= maxChunk) {
    return [{ id: doc.id, title: doc.title, excerpt: text }];
  }

  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: Array<{ id: string; title: string; excerpt: string }> = [];
  let buffer = "";

  const flush = () => {
    if (buffer.trim()) {
      chunks.push({
        id: `${doc.id}-${chunks.length + 1}`,
        title: doc.title,
        excerpt: buffer.trim(),
      });
      buffer = "";
    }
  };

  for (const p of paragraphs) {
    if (p.length > maxChunk) {
      flush();
      for (let i = 0; i < p.length; i += maxChunk) {
        chunks.push({
          id: `${doc.id}-${chunks.length + 1}`,
          title: doc.title,
          excerpt: p.slice(i, i + maxChunk),
        });
      }
    } else if ((buffer + "\n\n" + p).length > maxChunk) {
      flush();
      buffer = p;
    } else {
      buffer = buffer ? `${buffer}\n\n${p}` : p;
    }
  }
  flush();
  return chunks;
}

export function searchAcademicSources(
  question: string,
  departmentName: string,
  customDocs: CustomSchoolDoc[] = [],
  limit = 4
): RetrievedSource[] {
  const tokens = tokenizeQuery(`${question} ${departmentName}`);
  const normalizedDept = departmentName.replace(/\s+/g, "").toLowerCase();

  const scored: Array<{ score: number; source: RetrievedSource }> = [];

  // 1. Score user-uploaded custom school docs first (given priority boost when relevant)
  for (const customDoc of customDocs) {
    for (const chunk of chunkCustomDoc(customDoc)) {
      const hayTitle = chunk.title.toLowerCase();
      const hayBody = chunk.excerpt.toLowerCase();
      let score = 0;
      let matchCount = 0;

      for (const tok of tokens) {
        if (hayTitle.includes(tok)) {
          score += 8;
          matchCount++;
        }
        if (hayBody.includes(tok)) {
          score += 5;
          matchCount++;
        }
      }

      if (matchCount > 0 || customDocs.length <= 2) {
        scored.push({
          score: matchCount > 0 ? score + 25 : 4,
          source: {
            id: chunk.id,
            title: chunk.title,
            departmentName: "내가 등록한 학교 규정",
            category: "직접 등록 자료",
            sourceLabel: `사용자 등록 자료 · ${customDoc.addedAt}`,
            excerpt: chunk.excerpt,
            isCustom: true,
          },
        });
      }
    }
  }

  // 2. Score built-in Humanities Academic Knowledge Base
  for (const doc of ACADEMIC_KNOWLEDGE_DOCS) {
    let score = 0;
    const docDeptNorm = doc.departmentName.replace(/\s+/g, "").toLowerCase();
    const isCommonQuery =
      normalizedDept === "인문대학공통" || normalizedDept === "전체공통";

    if (!isCommonQuery && docDeptNorm === normalizedDept) {
      score += 10;
    } else if (doc.departmentId === "common") {
      score += 2;
    }

    const titleLower = doc.title.toLowerCase();
    const categoryLower = doc.category.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const keywordJoined = doc.keywords.join(" ").toLowerCase();

    for (const tok of tokens) {
      if (keywordJoined.includes(tok)) score += 7;
      if (titleLower.includes(tok)) score += 5;
      if (categoryLower.includes(tok)) score += 3;
      if (contentLower.includes(tok)) score += 3;
    }

    if (score > 0) {
      scored.push({
        score,
        source: {
          id: doc.id,
          title: doc.title,
          departmentName: doc.departmentName,
          category: doc.category,
          sourceLabel: `${doc.sourceLabel} (${doc.effectiveTerm})`,
          excerpt: doc.content,
          isCustom: false,
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const selected = scored.slice(0, limit).map((item) => item.source);

  // Ensure at least general overview docs if query was ultra-short/vague
  if (selected.length === 0) {
    return ACADEMIC_KNOWLEDGE_DOCS.slice(0, 2).map((doc) => ({
      id: doc.id,
      title: doc.title,
      departmentName: doc.departmentName,
      category: doc.category,
      sourceLabel: `${doc.sourceLabel} (${doc.effectiveTerm})`,
      excerpt: doc.content,
      isCustom: false,
    }));
  }

  return selected;
}
