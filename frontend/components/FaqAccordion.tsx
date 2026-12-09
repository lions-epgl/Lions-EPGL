"use client";

import { useMemo, useState } from "react";
import { ChevronDown, HelpCircle, Search } from "lucide-react";
import type { FaqDTO } from "@/types";

export function FaqAccordion({ faqs }: { faqs: FaqDTO[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?._id ?? null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const f of faqs) {
      if (f.category?.trim()) set.add(f.category.trim());
    }
    return ["All", ...Array.from(set)];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      const matchesCat =
        selectedCategory === "All" ||
        (item.category || "General").trim() === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [faqs, selectedCategory, search]);

  function toggleItem(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-6">
      {/* Search + Category Filters */}
      {faqs.length > 0 && (
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {categories.length > 2 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    selectedCategory === cat
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className="relative w-full md:w-80 md:ml-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* FAQ Dropdown List */}
      {filteredFaqs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
          <HelpCircle className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            No matching questions found
          </p>
          <p className="text-xs text-slate-500">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq._id;
            return (
              <div
                key={faq._id}
                className={`rounded-2xl bg-white border transition-colors ${
                  isOpen
                    ? "border-emerald-600/40 shadow-sm"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(faq._id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="space-y-1">
                    {faq.category && (
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {faq.category}
                      </span>
                    )}
                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-emerald-700 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
