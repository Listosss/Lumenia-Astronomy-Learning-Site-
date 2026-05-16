import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import GlossarySidebar from "../components/GlossarySidebar";
import GlossaryContent from "../components/GlossaryContent";
import { useAchievements } from "../context/useAchievements";
import { recordGlossaryTermViewed } from "../achievements/glossaryViews";
import { GLOSSARY_TERMS } from "../data/glossaryData";
import api from "../api/axios";
import "./GlossaryPage.css";

const PAGE_SIZE = 5;
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80";

function normalizeRu(s) {
  return s.trim().toLowerCase();
}

function firstLetterRu(term) {
  const t = term.trim();
  if (!t) return "";
  return t[0].toUpperCase();
}

/** Буквы, с которых начинаются термины в данных (для фильтра). */
function lettersFromGlossary(items) {
  const set = new Set();
  items.forEach((item) => {
    const L = firstLetterRu(item.term);
    if (L) set.add(L);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
}

/** Поиск только по названию термина, в реальном времени. */
function filterByTermName(items, searchQuery) {
  const q = normalizeRu(searchQuery);
  if (!q) return items;
  return items.filter((item) => normalizeRu(item.term).includes(q));
}

function filterByLetter(items, selectedLetter) {
  if (!selectedLetter) return items;
  return items.filter((item) => firstLetterRu(item.term) === selectedLetter);
}

function sortTermsAlphabetically(items) {
  return [...items].sort((a, b) => String(a.term || "").localeCompare(String(b.term || ""), "ru"));
}

const GlossaryPage = () => {
  const { unlockAchievement } = useAchievements();
  const [terms, setTerms] = useState(() => sortTermsAlphabetically(GLOSSARY_TERMS));
  const [loadingTerms, setLoadingTerms] = useState(true);

  useEffect(() => {
    let active = true;
    const loadGlossary = async () => {
      try {
        const response = await api.get("/glossary");
        const normalized = (response.data ?? []).map((item) => ({
          id: item.id,
          term: item.term,
          short_description: item.category ?? "Термин из базы знаний Lumenia",
          description: item.definition,
          image: item.sourceUrl || FALLBACK_IMAGE,
        }));
        if (active && normalized.length > 0) {
          setTerms(sortTermsAlphabetically(normalized));
        }
      } catch {
        // Keep local fallback terms if backend is unavailable.
      } finally {
        if (active) setLoadingTerms(false);
      }
    };
    loadGlossary();
    return () => {
      active = false;
    };
  }, []);

  const availableLetters = useMemo(() => lettersFromGlossary(terms), [terms]);

  const [selectedId, setSelectedId] = useState(() => terms[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [page, setPage] = useState(1);
  const hasGlossaryAchievementRequestRef = useRef(false);

  const filteredTerms = useMemo(() => {
    let list = terms;
    list = filterByTermName(list, searchQuery);
    list = filterByLetter(list, selectedLetter);
    return list;
  }, [terms, searchQuery, selectedLetter]);

  const totalPages = Math.max(1, Math.ceil(filteredTerms.length / PAGE_SIZE));

  const effectivePage = Math.min(page, totalPages);

  const paginatedTerms = useMemo(() => {
    const start = (effectivePage - 1) * PAGE_SIZE;
    return filteredTerms.slice(start, start + PAGE_SIZE);
  }, [filteredTerms, effectivePage]);

  const resolvedSelectedId = useMemo(() => {
    if (filteredTerms.length === 0) return null;
    if (filteredTerms.some((t) => t.id === selectedId)) return selectedId;
    return filteredTerms[0].id;
  }, [filteredTerms, selectedId]);

  const selectedTerm = useMemo(() => {
    if (!resolvedSelectedId) return null;
    return filteredTerms.find((t) => t.id === resolvedSelectedId) ?? null;
  }, [filteredTerms, resolvedSelectedId]);

  const handleSelectTerm = useCallback(
    (id) => {
      setSelectedId(id);
      if (!id) return;
      const count = recordGlossaryTermViewed(id);
      if (count >= 5 && !hasGlossaryAchievementRequestRef.current) {
        hasGlossaryAchievementRequestRef.current = true;
        unlockAchievement("glossary_5_terms")
          .then((ok) => {
            if (!ok) hasGlossaryAchievementRequestRef.current = false;
          })
          .catch(() => {
            hasGlossaryAchievementRequestRef.current = false;
          });
      }
    },
    [unlockAchievement]
  );

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleLetterFilter = (letter) => {
    setPage(1);
    setSelectedLetter((prev) => (prev === letter ? null : letter));
  };

  const handleClearLetterFilter = () => {
    setPage(1);
    setSelectedLetter(null);
  };

  return (
    <div className="glossary-page">
      <div className="glossary-page__bg" aria-hidden />
      <div className="glossary-page__shell">
        <Header />

        <main className="glossary-page__main">
          <div className="glossary-page__inner">
            <header className="glossary-page__intro">
              <h1 className="glossary-page__title">Астрономический глоссарий</h1>
              <p className="glossary-page__subtitle">
                Интерактивный справочник терминов, явлений и объектов Вселенной
              </p>
              {loadingTerms ? <p className="glossary-page__subtitle">Загрузка терминов из базы...</p> : null}
            </header>

            <div className="glossary-page__card">
              <GlossarySidebar
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                availableLetters={availableLetters}
                selectedLetter={selectedLetter}
                onLetterFilter={handleLetterFilter}
                onClearLetterFilter={handleClearLetterFilter}
                terms={paginatedTerms}
                selectedId={resolvedSelectedId}
                onSelectTerm={handleSelectTerm}
                currentPage={effectivePage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
              <GlossaryContent term={selectedTerm} />
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default GlossaryPage;
