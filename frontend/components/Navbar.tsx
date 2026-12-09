"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Menu, Search, X } from "lucide-react";
import type { CompanySettingsDTO, ProductCategoryDTO, ProductDTO } from "@/types";

export function Navbar({
  settings,
  categories,
}: {
  settings: CompanySettingsDTO;
  categories: ProductCategoryDTO[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"about" | "products" | null>(
    null
  );
  const [mobileSubmenu, setMobileSubmenu] = useState<"about" | "products" | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ProductDTO[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSearchOpen(false);
      setOpenDropdown(null);
      setMobileOpen(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (navRef.current && !navRef.current.contains(target)) {
        setOpenDropdown(null);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 150);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!searchOpen || !q) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(
          `/api/public/products?search=${encodeURIComponent(q)}&limit=6`,
          { signal: controller.signal }
        );
        const json = await res.json();
        if (res.ok && json.success && Array.isArray(json.data?.items)) {
          setSuggestions(json.data.items);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/products?search=${encodeURIComponent(q)}`);
  }

  const isAboutActive =
    pathname.startsWith("/about") ||
    pathname.startsWith("/mission-vision") ||
    pathname.startsWith("/team") ||
    pathname.startsWith("/clients");

  const isProductsActive = pathname.startsWith("/products");

  const aboutLinks = [
    { label: "About Company", href: "/about" },
    { label: "Mission & Vision", href: "/mission-vision" },
    { label: "Our Team Members", href: "/team" },
    { label: "Happy Clients", href: "/clients" },
  ];

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 w-full bg-slate-100/70 backdrop-blur-md border-b border-slate-200/70 shadow-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex h-full items-center gap-2.5 shrink-0 py-1"
            onClick={() => setMobileOpen(false)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || "/images/logo.svg"}
              alt={settings.companyName}
              className="h-full max-w-[220px] sm:max-w-[280px] w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            <Link
              href="/"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${pathname === "/"
                ? "text-emerald-800 bg-emerald-50"
                : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                }`}
            >
              Home
            </Link>

            {/* About Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("about")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "about"}
                onClick={() =>
                  setOpenDropdown(openDropdown === "about" ? null : "about")
                }
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isAboutActive
                  ? "text-emerald-800 bg-emerald-50"
                  : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                  }`}
              >
                <span>About</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {openDropdown === "about" && (
                <div className="absolute left-0 top-full pt-1.5 w-56 z-50">
                  <div className="rounded-xl bg-white border border-slate-200 shadow-xl py-2">
                    {aboutLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className={`block px-4 py-2.5 text-sm font-medium transition-colors ${pathname === item.href
                          ? "bg-emerald-50 text-emerald-800 font-semibold"
                          : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                          }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Products Dropdown (no generic /products link in nav) */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("products")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === "products"}
                onClick={() =>
                  setOpenDropdown(openDropdown === "products" ? null : "products")
                }
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${isProductsActive
                  ? "text-emerald-800 bg-emerald-50"
                  : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                  }`}
              >
                <span>Products</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {openDropdown === "products" && (
                <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                  <div className="rounded-xl bg-white border border-slate-200 shadow-xl py-2">
                    {categories.length === 0 ? (
                      <p className="px-4 py-2 text-xs text-slate-500">
                        No categories available
                      </p>
                    ) : (
                      categories.map((cat) => (
                        <Link
                          key={cat._id}
                          href={`/products/${cat.slug}`}
                          onClick={() => setOpenDropdown(null)}
                          className={`block px-4 py-2.5 text-sm font-medium transition-colors ${pathname.startsWith(`/products/${cat.slug}`)
                            ? "bg-emerald-50 text-emerald-800 font-semibold"
                            : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                            }`}
                        >
                          {cat.name}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/blog"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${pathname.startsWith("/blog")
                ? "text-emerald-800 bg-emerald-50"
                : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                }`}
            >
              Blog
            </Link>

            <Link
              href="/faq"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${pathname.startsWith("/faq")
                ? "text-emerald-800 bg-emerald-50"
                : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                }`}
            >
              FAQ
            </Link>

            <Link
              href="/contact"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${pathname === "/contact"
                ? "text-emerald-800 bg-emerald-50"
                : "text-slate-700 hover:text-emerald-800 hover:bg-slate-50"
                }`}
            >
              Contact
            </Link>
          </nav>

          {/* Search + Mobile Toggle */}
          <div ref={searchContainerRef} className="relative flex items-center gap-2">
            {/* Inline Right-to-Left Sliding Search Input */}
            <form
              onSubmit={handleSearchSubmit}
              className={`flex items-center overflow-hidden transition-all duration-300 ease-out origin-right ${
                searchOpen
                  ? "w-44 sm:w-64 md:w-72 opacity-100 translate-x-0"
                  : "w-0 opacity-0 translate-x-4 pointer-events-none"
              }`}
            >
              <div className="relative w-full">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-300 bg-white pl-3 pr-8 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`rounded-xl border p-2 transition-colors ${
                searchOpen
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200"
              }`}
              aria-label="Search products"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {/* Live Search Suggestions Dropdown */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden">
                {(() => {
                  const qLower = searchQuery.trim().toLowerCase();
                  const matchedCategories = categories.filter((c) =>
                    c.name.toLowerCase().includes(qLower)
                  );

                  if (searchLoading) {
                    return (
                      <div className="flex items-center gap-2 px-4 py-4 text-xs text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                        <span>Searching available products...</span>
                      </div>
                    );
                  }

                  if (matchedCategories.length === 0 && suggestions.length === 0) {
                    return (
                      <div className="px-4 py-4 text-xs text-slate-500 text-center">
                        No matching products or categories found.
                      </div>
                    );
                  }

                  return (
                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                      {matchedCategories.length > 0 && (
                        <div className="p-2">
                          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Categories
                          </p>
                          {matchedCategories.slice(0, 3).map((cat) => (
                            <Link
                              key={cat._id}
                              href={`/products/${cat.slug}`}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                            >
                              <span>{cat.name}</span>
                              <span className="text-[10px] text-emerald-600">Category &rarr;</span>
                            </Link>
                          ))}
                        </div>
                      )}

                      {suggestions.length > 0 && (
                        <div className="p-2">
                          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Products
                          </p>
                          {suggestions.map((product) => {
                            const catObj =
                              typeof product.category === "object" && product.category
                                ? product.category
                                : null;
                            const catSlug = catObj?.slug || product.categorySlug || "all";
                            const catName = catObj?.name || product.categoryName || "";

                            return (
                              <Link
                                key={product._id}
                                href={`/products/${catSlug}/${product.slug}`}
                                onClick={() => {
                                  setSearchOpen(false);
                                  setSearchQuery("");
                                }}
                                className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-emerald-50 transition-colors"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={product.mainImageUrl}
                                  alt={product.name}
                                  className="h-10 w-10 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-slate-900 truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {catName || product.brand || product.modelName}
                                  </p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      <Link
                        href={`/products?search=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setSearchOpen(false)}
                        className="block bg-slate-50 px-4 py-2.5 text-center text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                      >
                        View all results for &ldquo;{searchQuery.trim()}&rdquo; &rarr;
                      </Link>
                    </div>
                  );
                })()}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${pathname === "/"
              ? "bg-emerald-50 text-emerald-800"
              : "text-slate-700"
              }`}
          >
            Home
          </Link>

          <div>
            <button
              type="button"
              onClick={() =>
                setMobileSubmenu(mobileSubmenu === "about" ? null : "about")
              }
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>About</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileSubmenu === "about" ? "rotate-180" : ""
                  }`}
              />
            </button>
            {mobileSubmenu === "about" && (
              <div className="pl-4 space-y-1 mt-1">
                {aboutLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() =>
                setMobileSubmenu(
                  mobileSubmenu === "products" ? null : "products"
                )
              }
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>Products</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileSubmenu === "products" ? "rotate-180" : ""
                  }`}
              />
            </button>
            {mobileSubmenu === "products" && (
              <div className="pl-4 space-y-1 mt-1">
                {categories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={`/products/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/blog"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Blog
          </Link>
          <Link
            href="/faq"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            FAQ
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Contact
          </Link>
        </div>
      )}
    </header>
  );
}
