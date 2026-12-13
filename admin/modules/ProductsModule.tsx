"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Edit2,
  Eye,
  FileText,
  FolderPlus,
  Plus,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { apiRequest } from "@/admin/services/apiClient";
import { Modal } from "@/admin/components/Modal";
import { ConfirmDialog } from "@/admin/components/ConfirmDialog";
import { ImageUploadField } from "@/admin/components/ImageUploadField";
import { RichTextEditor } from "@/admin/components/RichTextEditor";
import { computeDiscountPercentage, formatCurrency } from "@/backend/utils/pricing";
import type { ImageAsset, ProductCategoryDTO, ProductDTO, ProductSpecification } from "@/types";

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface ProductFormState {
  name: string;
  slug: string;
  category: string;
  brand: string;
  modelName: string;
  capacity: string;
  dimensions: string;
  powerRequirements: string;
  material: string;
  shortDescription: string;
  fullDescriptionHtml: string;
  regularPrice: string;
  discountedPrice: string;
  currency: string;
  isNegotiable: boolean;
  contactForPrice: boolean;
  rating: number;
  mainImageUrl: string;
  mainImagePublicId: string;
  galleryImages: ImageAsset[];
  specifications: ProductSpecification[];
  warrantyPeriod: string;
  guaranteeInfo: string;
  serviceConditions: string;
  afterSalesService: string;
  installationInfo: string;
  maintenanceInfo: string;
  deliveryInfo: string;
  availability: "in_stock" | "out_of_stock" | "made_to_order" | "pre_order";
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_PRODUCT: ProductFormState = {
  name: "",
  slug: "",
  category: "",
  brand: "",
  modelName: "",
  capacity: "",
  dimensions: "",
  powerRequirements: "",
  material: "",
  shortDescription: "",
  fullDescriptionHtml: "",
  regularPrice: "",
  discountedPrice: "",
  currency: "BDT",
  isNegotiable: false,
  contactForPrice: false,
  rating: 4.8,
  mainImageUrl: "",
  mainImagePublicId: "",
  galleryImages: [],
  specifications: [{ key: "", value: "" }],
  warrantyPeriod: "",
  guaranteeInfo: "",
  serviceConditions: "",
  afterSalesService: "",
  installationInfo: "",
  maintenanceInfo: "",
  deliveryInfo: "",
  availability: "in_stock",
  isFeatured: false,
  isActive: true,
  displayOrder: 0,
  seoTitle: "",
  seoDescription: "",
};

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  displayOrder: 0,
  isActive: true,
};

export function ProductsModule() {
  const [categories, setCategories] = useState<ProductCategoryDTO[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  // Product modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<ProductDTO | null>(null);
  const [prodForm, setProdForm] = useState<ProductFormState>(EMPTY_PRODUCT);
  const [prodError, setProdError] = useState("");

  // Import Catalog (PDF) modal
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [catalogUrl, setCatalogUrl] = useState("");
  const [catalogName, setCatalogName] = useState("");
  const [selectedCatalogFile, setSelectedCatalogFile] = useState<File | null>(null);
  const [catalogUploading, setCatalogUploading] = useState(false);
  const [catalogError, setCatalogError] = useState("");
  const [catalogMessage, setCatalogMessage] = useState("");
  const catalogInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  // Preview & Delete product
  const [previewProd, setPreviewProd] = useState<ProductDTO | null>(null);
  const [deleteProdTarget, setDeleteProdTarget] = useState<ProductDTO | null>(null);

  // Category modal + delete reassignment
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ProductCategoryDTO | null>(null);
  const [catForm, setCatForm] = useState(EMPTY_CATEGORY);
  const [catError, setCatError] = useState("");
  const [deleteCatTarget, setDeleteCatTarget] =
    useState<ProductCategoryDTO | null>(null);
  const [reassignTo, setReassignTo] = useState("");
  const [deleteCatMode, setDeleteCatMode] = useState<"reassign" | "remove">(
    "reassign"
  );

  const loadCategories = useCallback(async () => {
    const data = await apiRequest<ProductCategoryDTO[]>("/api/admin/categories");
    setCategories(data);
    return data;
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        categoryId: activeTab,
        sort,
        page: String(page),
        limit: "10",
      });
      if (search.trim()) params.set("search", search.trim());
      const res = await apiRequest<{
        items: ProductDTO[];
        total: number;
        totalPages: number;
      }>(`/api/admin/products?${params.toString()}`);
      setProducts(res.items);
      setTotalProducts(res.total);
      setTotalPages(res.totalPages);
    } finally {
      setLoading(false);
    }
  }, [activeTab, sort, page, search]);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await apiRequest<{ catalogPdfUrl: string; catalogPdfName: string }>(
        "/api/admin/catalog"
      );
      setCatalogUrl(res.catalogPdfUrl || "");
      setCatalogName(res.catalogPdfName || "");
    } catch {
      // Ignore initial catalog fetch error
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadCategories());
  }, [loadCategories]);

  useEffect(() => {
    void Promise.resolve().then(() => loadProducts());
  }, [loadProducts]);

  useEffect(() => {
    void Promise.resolve().then(() => loadCatalog());
  }, [loadCatalog]);

  function handleCatalogFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCatalogError("");
    setCatalogMessage("");
    setSelectedCatalogFile(file);
    if (catalogInputRef.current) catalogInputRef.current.value = "";
  }

  async function handleCatalogSave() {
    if (!selectedCatalogFile) {
      setCatalogError("Please choose a PDF file first.");
      return;
    }
    setCatalogError("");
    setCatalogMessage("");
    setCatalogUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedCatalogFile);
      const res = await apiRequest<{ catalogPdfUrl: string; catalogPdfName: string }>(
        "/api/admin/catalog",
        { method: "POST", body: formData }
      );
      setCatalogUrl(res.catalogPdfUrl);
      setCatalogName(res.catalogPdfName);
      setSelectedCatalogFile(null);
      setCatalogModalOpen(false);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : "Failed to save PDF");
    } finally {
      setCatalogUploading(false);
    }
  }

  async function handleCatalogDelete() {
    setCatalogError("");
    setCatalogMessage("");
    setCatalogUploading(true);
    try {
      await apiRequest("/api/admin/catalog", { method: "DELETE" });
      setCatalogUrl("");
      setCatalogName("");
      setCatalogMessage("Product catalog removed.");
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : "Failed to remove catalog");
    } finally {
      setCatalogUploading(false);
    }
  }

  const totalCountAll = categories.reduce(
    (sum, c) => sum + (c.productCount ?? 0),
    0
  );

  function openAddCategory() {
    setEditingCat(null);
    setCatForm({ ...EMPTY_CATEGORY, displayOrder: categories.length + 1 });
    setCatError("");
    setCatModalOpen(true);
  }

  function openEditCategory(cat: ProductCategoryDTO) {
    setEditingCat(cat);
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      imagePublicId: cat.imagePublicId || "",
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
    });
    setCatError("");
    setCatModalOpen(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setCatError("");
    try {
      const payload = { ...catForm, slug: catForm.slug || toSlug(catForm.name) };
      if (editingCat) {
        await apiRequest(`/api/admin/categories/${editingCat._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setCatModalOpen(false);
      await loadCategories();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  function openDeleteCategory(cat: ProductCategoryDTO) {
    const others = categories.filter((c) => c._id !== cat._id);
    setReassignTo(others[0]?._id || "");
    setDeleteCatMode(others.length > 0 ? "reassign" : "remove");
    setDeleteCatTarget(cat);
  }

  async function handleDeleteCategory() {
    if (!deleteCatTarget) return;
    setSaving(true);
    try {
      const params = new URLSearchParams();
      if ((deleteCatTarget.productCount ?? 0) > 0) {
        if (deleteCatMode === "reassign" && reassignTo) {
          params.set("reassignTo", reassignTo);
        } else {
          params.set("deleteProducts", "true");
        }
      }
      await apiRequest(
        `/api/admin/categories/${deleteCatTarget._id}?${params.toString()}`,
        { method: "DELETE" }
      );
      if (activeTab === deleteCatTarget._id) {
        setActiveTab("all");
      }
      setDeleteCatTarget(null);
      await Promise.all([loadCategories(), loadProducts()]);
    } finally {
      setSaving(false);
    }
  }

  function openAddProduct() {
    setEditingProd(null);
    setProdForm({
      ...EMPTY_PRODUCT,
      category:
        activeTab !== "all" ? activeTab : categories[0]?._id || "",
      displayOrder: totalProducts + 1,
    });
    setProdError("");
    setProdModalOpen(true);
  }

  function openEditProduct(p: ProductDTO) {
    setEditingProd(p);
    const catId =
      typeof p.category === "object" ? p.category._id : String(p.category);
    setProdForm({
      name: p.name,
      slug: p.slug,
      category: catId,
      brand: p.brand || "",
      modelName: p.modelName || "",
      capacity: p.capacity || "",
      dimensions: p.dimensions || "",
      powerRequirements: p.powerRequirements || "",
      material: p.material || "",
      shortDescription: p.shortDescription,
      fullDescriptionHtml: p.fullDescriptionHtml || "",
      regularPrice:
        typeof p.regularPrice === "number" ? String(p.regularPrice) : "",
      discountedPrice:
        typeof p.discountedPrice === "number" ? String(p.discountedPrice) : "",
      currency: p.currency || "BDT",
      isNegotiable: p.isNegotiable,
      contactForPrice: p.contactForPrice,
      rating: p.rating ?? 4.8,
      mainImageUrl: p.mainImageUrl,
      mainImagePublicId: p.mainImagePublicId || "",
      galleryImages: p.galleryImages || [],
      specifications:
        p.specifications && p.specifications.length > 0
          ? p.specifications
          : [{ key: "", value: "" }],
      warrantyPeriod: p.warrantyPeriod || "",
      guaranteeInfo: p.guaranteeInfo || "",
      serviceConditions: p.serviceConditions || "",
      afterSalesService: p.afterSalesService || "",
      installationInfo: p.installationInfo || "",
      maintenanceInfo: p.maintenanceInfo || "",
      deliveryInfo: p.deliveryInfo || "",
      availability: p.availability,
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      displayOrder: p.displayOrder,
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
    });
    setProdError("");
    setProdModalOpen(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setProdError("");

    try {
      const regNum =
        prodForm.regularPrice.trim() !== ""
          ? Number(prodForm.regularPrice)
          : null;
      const discNum =
        prodForm.discountedPrice.trim() !== ""
          ? Number(prodForm.discountedPrice)
          : null;

      if (
        discNum !== null &&
        (regNum === null || Number.isNaN(regNum) || discNum >= regNum)
      ) {
        setProdError(
          "Discounted price must be lower than the regular price."
        );
        setSaving(false);
        return;
      }

      const payload = {
        ...prodForm,
        slug: prodForm.slug || toSlug(prodForm.name),
        regularPrice: regNum,
        discountedPrice: discNum,
        specifications: prodForm.specifications.filter(
          (s) => s.key.trim() && s.value.trim()
        ),
        galleryImages: prodForm.galleryImages.filter((g) => g.url.trim()),
      };

      if (editingProd) {
        await apiRequest(`/api/admin/products/${editingProd._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setProdModalOpen(false);
      await Promise.all([loadCategories(), loadProducts()]);
    } catch (err) {
      setProdError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleProductActive(p: ProductDTO) {
    const catId =
      typeof p.category === "object" ? p.category._id : String(p.category);
    await apiRequest(`/api/admin/products/${p._id}`, {
      method: "PUT",
      body: JSON.stringify({
        ...p,
        category: catId,
        isActive: !p.isActive,
      }),
    });
    await loadProducts();
  }

  async function handleDeleteProduct() {
    if (!deleteProdTarget) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/products/${deleteProdTarget._id}`, {
        method: "DELETE",
      });
      setDeleteProdTarget(null);
      await Promise.all([loadCategories(), loadProducts()]);
    } finally {
      setSaving(false);
    }
  }

  const parsedReg =
    prodForm.regularPrice.trim() !== "" ? Number(prodForm.regularPrice) : null;
  const parsedDisc =
    prodForm.discountedPrice.trim() !== ""
      ? Number(prodForm.discountedPrice)
      : null;
  const discountPct = computeDiscountPercentage(parsedReg, parsedDisc);

  const selectedCategoryObj = categories.find((c) => c._id === activeTab);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Products &amp; Category Management
          </h1>
          <p className="text-sm text-slate-500">
            Dynamic category tabs, pricing, technical specifications, and inventory visibility.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCatalogError("");
              setCatalogMessage("");
              setSelectedCatalogFile(null);
              setCatalogModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UploadCloud className="h-4 w-4 text-emerald-700" />
            Import Catalog
          </button>
          <button
            type="button"
            onClick={openAddCategory}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <FolderPlus className="h-4 w-4" />
            Add Category
          </button>
          <button
            type="button"
            onClick={openAddProduct}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Dynamic Category Tabs */}
      <div className="rounded-2xl bg-white border border-slate-200 p-2 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("all");
              setPage(1);
            }}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "all"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Products ({totalCountAll})
          </button>

          {categories.map((cat) => (
            <div key={cat._id} className="shrink-0 flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab(cat._id);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === cat._id
                    ? "bg-emerald-700 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {cat.name} ({cat.productCount ?? 0})
                {!cat.isActive && " · Hidden"}
              </button>
            </div>
          ))}
        </div>

        {selectedCategoryObj && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-2 pt-2 text-xs text-slate-600">
            <span>
              Category: <strong>{selectedCategoryObj.name}</strong> (
              <code>/products/{selectedCategoryObj.slug}</code>)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditCategory(selectedCategoryObj)}
                className="font-semibold text-emerald-700 hover:underline"
              >
                Edit Category
              </button>
              <button
                type="button"
                onClick={() => openDeleteCategory(selectedCategoryObj)}
                className="font-semibold text-red-600 hover:underline"
              >
                Delete Category
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search products by name, brand, or model..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="order">Sort: Display Order</option>
          <option value="newest">Sort: Newest First</option>
          <option value="name">Sort: Name (A-Z)</option>
          <option value="price_asc">Sort: Price Low-High</option>
          <option value="price_desc">Sort: Price High-Low</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-auto max-h-[62vh]">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 shadow-2xs">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Regular Price</th>
                <th className="px-4 py-3">Discounted</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No products found in this view.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const catName =
                    typeof p.category === "object" ? p.category.name : "—";
                  return (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.mainImageUrl}
                            alt={p.name}
                            className="h-12 w-12 rounded-xl border border-slate-200 object-contain bg-white p-1 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[220px]">
                              {p.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {p.brand || p.modelName || p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {catName}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                        {p.contactForPrice
                          ? "Contact for Price"
                          : p.regularPrice
                          ? formatCurrency(p.regularPrice, p.currency)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700 whitespace-nowrap">
                        {p.discountedPrice
                          ? formatCurrency(p.discountedPrice, p.currency)
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {p.isFeatured ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            <Star className="h-3 w-3 fill-amber-500" />
                            Featured
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Standard</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs capitalize text-slate-700 whitespace-nowrap">
                        {p.availability.replace(/_/g, " ")}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleProductActive(p)}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            p.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {p.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setPreviewProd(p)}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-sky-700"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteProdTarget(p)}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages} ({totalProducts} items)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        open={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        title={editingProd ? "Edit Product" : "Add New Product"}
        subtitle="Complete product catalog entry with flexible technical specifications."
        size="2xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-6">
          {prodError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700">
              {prodError}
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800 border-b border-slate-200 pb-1">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={prodForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setProdForm({
                      ...prodForm,
                      name,
                      slug: editingProd ? prodForm.slug : toSlug(name),
                    });
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  required
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select Category...</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unique Slug *
                </label>
                <input
                  required
                  value={prodForm.slug}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, slug: toSlug(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brand
                </label>
                <input
                  value={prodForm.brand}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, brand: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Model
                </label>
                <input
                  value={prodForm.modelName}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, modelName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Capacity
                </label>
                <input
                  value={prodForm.capacity}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, capacity: e.target.value })
                  }
                  placeholder="e.g. 630 kg / 580 Wp / 1000 kVA"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dimensions
                </label>
                <input
                  value={prodForm.dimensions}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, dimensions: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Power Requirements
                </label>
                <input
                  value={prodForm.powerRequirements}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      powerRequirements: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Material / Build
                </label>
                <input
                  value={prodForm.material}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, material: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Description *
              </label>
              <textarea
                required
                rows={2}
                value={prodForm.shortDescription}
                onChange={(e) =>
                  setProdForm({ ...prodForm, shortDescription: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <RichTextEditor
              label="Full Product Description"
              value={prodForm.fullDescriptionHtml}
              onChange={(html) =>
                setProdForm({ ...prodForm, fullDescriptionHtml: html })
              }
            />
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800 border-b border-slate-200 pb-1">
              Pricing (Default Currency: BDT ৳)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Regular Price
                </label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.regularPrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, regularPrice: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Discounted Price{" "}
                  {discountPct ? (
                    <span className="text-red-600">({discountPct}% OFF)</span>
                  ) : null}
                </label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.discountedPrice}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      discountedPrice: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Currency
                </label>
                <input
                  value={prodForm.currency}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, currency: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rating (0–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={5}
                  value={prodForm.rating}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, rating: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={prodForm.isNegotiable}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, isNegotiable: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                Negotiable Price
              </label>
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={prodForm.contactForPrice}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      contactForPrice: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                Contact for Price (Hide numeric pricing)
              </label>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800 border-b border-slate-200 pb-1">
              Images
            </h3>
            <ImageUploadField
              label="Main Product Image"
              value={prodForm.mainImageUrl}
              publicId={prodForm.mainImagePublicId}
              folder="products"
              required
              onChange={(url, publicId) =>
                setProdForm({
                  ...prodForm,
                  mainImageUrl: url,
                  mainImagePublicId: publicId ?? prodForm.mainImagePublicId,
                })
              }
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Gallery Images
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setProdForm({
                      ...prodForm,
                      galleryImages: [...prodForm.galleryImages, { url: "" }],
                    })
                  }
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  + Add Gallery Image
                </button>
              </div>
              {prodForm.galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      Gallery Image #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm({
                          ...prodForm,
                          galleryImages: prodForm.galleryImages.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <ImageUploadField
                    label=""
                    value={img.url}
                    publicId={img.publicId}
                    folder="products/gallery"
                    onChange={(url, publicId) => {
                      const next = [...prodForm.galleryImages];
                      next[idx] = { url, publicId };
                      setProdForm({ ...prodForm, galleryImages: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Technical Specifications */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1">
              <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800">
                Technical Specifications (Custom Key / Value)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setProdForm({
                    ...prodForm,
                    specifications: [
                      ...prodForm.specifications,
                      { key: "", value: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Specification
              </button>
            </div>

            <div className="space-y-2">
              {prodForm.specifications.map((spec, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    value={spec.key}
                    onChange={(e) => {
                      const next = [...prodForm.specifications];
                      next[idx] = { ...next[idx], key: e.target.value };
                      setProdForm({ ...prodForm, specifications: next });
                    }}
                    placeholder="Specification Name (e.g. Rated Speed)"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...prodForm.specifications];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setProdForm({ ...prodForm, specifications: next });
                    }}
                    placeholder="Value (e.g. 1.75 m/s)"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProdForm({
                        ...prodForm,
                        specifications: prodForm.specifications.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label="Remove specification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Warranty & Service */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800 border-b border-slate-200 pb-1">
              Warranty, Guarantee &amp; Service
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Warranty Period
                </label>
                <input
                  value={prodForm.warrantyPeriod}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, warrantyPeriod: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guarantee Information
                </label>
                <input
                  value={prodForm.guaranteeInfo}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, guaranteeInfo: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Service Conditions
                </label>
                <input
                  value={prodForm.serviceConditions}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      serviceConditions: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  After-Sales Service
                </label>
                <input
                  value={prodForm.afterSalesService}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      afterSalesService: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Installation Details
                </label>
                <input
                  value={prodForm.installationInfo}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      installationInfo: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Maintenance Information
                </label>
                <input
                  value={prodForm.maintenanceInfo}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      maintenanceInfo: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery Information
                </label>
                <input
                  value={prodForm.deliveryInfo}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, deliveryInfo: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Additional Options & SEO */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800 border-b border-slate-200 pb-1">
              Visibility &amp; SEO
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Availability
                </label>
                <select
                  value={prodForm.availability}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      availability: e.target.value as ProductFormState["availability"],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="made_to_order">Made to Order</option>
                  <option value="pre_order">Pre-Order</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.displayOrder}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      displayOrder: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end gap-5 pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, isFeatured: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-700"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={prodForm.isActive}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, isActive: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-700"
                  />
                  Active
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  SEO Title
                </label>
                <input
                  value={prodForm.seoTitle}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, seoTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  SEO Description
                </label>
                <input
                  value={prodForm.seoDescription}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, seoDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setProdModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              {saving ? "Saving Product..." : "Save Product"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Product Quick Preview Modal */}
      <Modal
        open={Boolean(previewProd)}
        onClose={() => setPreviewProd(null)}
        title={previewProd?.name || "Product Preview"}
        size="lg"
      >
        {previewProd && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewProd.mainImageUrl}
                alt={previewProd.name}
                className="h-44 w-44 rounded-xl border border-slate-200 object-contain bg-slate-50 p-2"
              />
              <div className="space-y-2">
                <p className="font-bold text-lg text-slate-900">
                  {previewProd.name}
                </p>
                <p className="text-slate-600">{previewProd.shortDescription}</p>
                <p className="font-bold text-emerald-700">
                  {previewProd.contactForPrice
                    ? "Contact for Price"
                    : previewProd.discountedPrice
                    ? `${formatCurrency(
                        previewProd.discountedPrice,
                        previewProd.currency
                      )} (was ${formatCurrency(
                        previewProd.regularPrice,
                        previewProd.currency
                      )})`
                    : formatCurrency(
                        previewProd.regularPrice,
                        previewProd.currency
                      ) || "Price on Request"}
                </p>
                {typeof previewProd.category === "object" && (
                  <a
                    href={`/products/${previewProd.category.slug}/${previewProd.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-emerald-700 underline"
                  >
                    Open Public Product Page &rarr;
                  </a>
                )}
              </div>
            </div>
            {previewProd.specifications?.length > 0 && (
              <div className="border-t pt-3">
                <p className="font-bold text-slate-800 mb-2">Specifications</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {previewProd.specifications.map((s, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs flex justify-between"
                    >
                      <span className="font-semibold text-slate-600">{s.key}</span>
                      <span className="text-slate-900">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add/Edit Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? "Edit Category" : "Add Product Category"}
        size="md"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          {catError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {catError}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category Name *
            </label>
            <input
              required
              value={catForm.name}
              onChange={(e) => {
                const name = e.target.value;
                setCatForm({
                  ...catForm,
                  name,
                  slug: editingCat ? catForm.slug : toSlug(name),
                });
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Unique Slug *
            </label>
            <input
              required
              value={catForm.slug}
              onChange={(e) =>
                setCatForm({ ...catForm, slug: toSlug(e.target.value) })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <ImageUploadField
            label="Category Image (Optional)"
            value={catForm.imageUrl}
            publicId={catForm.imagePublicId}
            folder="categories"
            onChange={(url, publicId) =>
              setCatForm({
                ...catForm,
                imageUrl: url,
                imagePublicId: publicId ?? catForm.imagePublicId,
              })
            }
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={catForm.description}
              onChange={(e) =>
                setCatForm({ ...catForm, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={catForm.displayOrder}
                onChange={(e) =>
                  setCatForm({
                    ...catForm,
                    displayOrder: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={catForm.isActive}
                  onChange={(e) =>
                    setCatForm({ ...catForm, isActive: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                Active
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteProdTarget)}
        onClose={() => setDeleteProdTarget(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Remove "${deleteProdTarget?.name}" from the catalog?`}
        loading={saving}
      />

      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        onConfirm={handleDeleteCategory}
        title="Delete Category"
        message={
          (deleteCatTarget?.productCount ?? 0) > 0
            ? `Category "${deleteCatTarget?.name}" has ${deleteCatTarget?.productCount} product(s). Reassign them or confirm deletion:`
            : `Delete category "${deleteCatTarget?.name}"?`
        }
        loading={saving}
      >
        {(deleteCatTarget?.productCount ?? 0) > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2.5 text-xs">
            {categories.filter((c) => c._id !== deleteCatTarget?._id).length >
              0 && (
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="prodModuleDeleteCatMode"
                  checked={deleteCatMode === "reassign"}
                  onChange={() => setDeleteCatMode("reassign")}
                  className="mt-0.5"
                />
                <div className="flex-1 space-y-1.5">
                  <span className="font-semibold text-slate-900">
                    Reassign products to another category
                  </span>
                  <select
                    value={reassignTo}
                    onChange={(e) => setReassignTo(e.target.value)}
                    disabled={deleteCatMode !== "reassign"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {categories
                      .filter((c) => c._id !== deleteCatTarget?._id)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              </label>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="prodModuleDeleteCatMode"
                checked={deleteCatMode === "remove"}
                onChange={() => setDeleteCatMode("remove")}
              />
              <span className="font-semibold text-red-700">
                Remove associated products with this category
              </span>
            </label>
          </div>
        )}
      </ConfirmDialog>

      {/* Import Catalog PDF Modal */}
      <Modal
        open={catalogModalOpen}
        onClose={() => {
          setSelectedCatalogFile(null);
          setCatalogModalOpen(false);
        }}
        title="Import Product Catalog (PDF)"
        subtitle="Select a PDF catalog and click Save Catalog to publish it on the Products page."
        size="md"
      >
        <div className="space-y-4">
          {catalogMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
              {catalogMessage}
            </div>
          )}
          {catalogError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700">
              {catalogError}
            </div>
          )}

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center space-y-3">
            <FileText className="mx-auto h-9 w-9 text-emerald-700" />
            {selectedCatalogFile ? (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Selected PDF (Ready to Save)
                </p>
                <p className="text-sm font-bold text-slate-900 break-all">
                  {selectedCatalogFile.name}
                </p>
              </div>
            ) : catalogUrl ? (
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 break-all">
                  {catalogName || "Product Catalog.pdf"}
                </p>
                <a
                  href="/api/public/catalog/download"
                  className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Download Current PDF &rarr;
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No product catalog PDF uploaded yet (max 15MB).
              </p>
            )}

            <input
              ref={catalogInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleCatalogFileSelect}
              className="hidden"
            />

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                disabled={catalogUploading}
                onClick={() => catalogInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
              >
                <UploadCloud className="h-4 w-4" />
                {selectedCatalogFile
                  ? "Change PDF"
                  : catalogUrl
                  ? "Choose New PDF"
                  : "Choose Catalog PDF"}
              </button>

              {catalogUrl && !selectedCatalogFile && (
                <button
                  type="button"
                  disabled={catalogUploading}
                  onClick={handleCatalogDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={catalogUploading}
              onClick={() => {
                setSelectedCatalogFile(null);
                setCatalogModalOpen(false);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={catalogUploading || !selectedCatalogFile}
              onClick={handleCatalogSave}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50"
            >
              {catalogUploading ? "Saving..." : "Save Catalog"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
