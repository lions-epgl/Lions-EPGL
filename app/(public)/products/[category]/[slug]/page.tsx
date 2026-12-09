import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import {
  getProductBySlug,
  getPublicSettings,
} from "@/backend/services/publicDataService";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { computeDiscountPercentage, formatCurrency } from "@/backend/utils/pricing";
import { ProductGallery } from "@/frontend/components/ProductGallery";
import { ProductCard } from "@/frontend/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const { product } = await getProductBySlug(slug, category);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.shortDescription,
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.shortDescription,
      images: product.mainImageUrl ? [product.mainImageUrl] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: categorySlug, slug } = await params;
  const [{ product, related }, settings] = await Promise.all([
    getProductBySlug(slug, categorySlug),
    getPublicSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const catObj =
    typeof product.category === "object" && product.category
      ? product.category
      : null;

  const discountPct = computeDiscountPercentage(
    product.regularPrice,
    product.discountedPrice
  );
  const hasDiscount =
    discountPct !== null && typeof product.discountedPrice === "number";

  const whatsappNum = settings.whatsappNumber?.replace(/[^\d]/g, "");
  const whatsappUrl = whatsappNum
    ? `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
        `Hello, I would like to inquire about "${product.name}" (${product.modelName || product.slug}).`
      )}`
    : "";

  const baseSpecs: Array<{ key: string; value: string }> = [
    ...(product.brand ? [{ key: "Brand", value: product.brand }] : []),
    ...(product.modelName ? [{ key: "Model", value: product.modelName }] : []),
    ...(product.capacity ? [{ key: "Capacity", value: product.capacity }] : []),
    ...(product.dimensions
      ? [{ key: "Dimensions", value: product.dimensions }]
      : []),
    ...(product.powerRequirements
      ? [{ key: "Power Requirements", value: product.powerRequirements }]
      : []),
    ...(product.material ? [{ key: "Material", value: product.material }] : []),
    ...(product.specifications || []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.mainImageUrl,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    offers:
      !product.contactForPrice && (product.discountedPrice || product.regularPrice)
        ? {
            "@type": "Offer",
            priceCurrency: product.currency || "BDT",
            price: product.discountedPrice ?? product.regularPrice,
            availability:
              product.availability === "out_of_stock"
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
          }
        : undefined,
  };

  return (
    <div className="bg-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-800">
            Home
          </Link>
          <span>/</span>
          {catObj && (
            <>
              <Link
                href={`/products/${catObj.slug}`}
                className="hover:text-emerald-800 font-medium"
              >
                {catObj.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="font-semibold text-slate-900 truncate">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Detail Section */}
      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <ProductGallery
              mainImage={product.mainImageUrl}
              gallery={product.galleryImages || []}
              productName={product.name}
            />
          </div>

          {/* Core Info */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              {catObj && (
                <Link
                  href={`/products/${catObj.slug}`}
                  className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800"
                >
                  {catObj.name}
                </Link>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                  product.availability === "in_stock"
                    ? "bg-emerald-100 text-emerald-800"
                    : product.availability === "out_of_stock"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {product.availability.replace(/_/g, " ")}
              </span>
              {typeof product.rating === "number" && product.rating > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)} / 5.0
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {product.name}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Pricing Box */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2">
              {product.contactForPrice ? (
                <p className="text-xl font-extrabold text-emerald-900">
                  Contact for Custom Engineering Quotation
                </p>
              ) : hasDiscount ? (
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-extrabold text-emerald-800">
                    {formatCurrency(product.discountedPrice, product.currency)}
                  </span>
                  <span className="text-base text-slate-400 line-through">
                    {formatCurrency(product.regularPrice, product.currency)}
                  </span>
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    Save {discountPct}%
                  </span>
                </div>
              ) : typeof product.regularPrice === "number" ? (
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-800">
                  {formatCurrency(product.regularPrice, product.currency)}
                </span>
              ) : (
                <p className="text-xl font-extrabold text-emerald-900">
                  Request Project Quotation
                </p>
              )}

              {product.isNegotiable && (
                <p className="text-xs font-semibold text-emerald-800">
                  * Project pricing is negotiable based on site specifications &amp; quantity.
                </p>
              )}
            </div>

            {/* Inquiry CTAs */}
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={`/contact?product=${encodeURIComponent(product.name)}`}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-800 transition-colors shadow-sm"
              >
                <PhoneCall className="h-4 w-4" />
                Request Product Inquiry
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-red-700 transition-colors shadow-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Inquiry
                </a>
              )}
            </div>

            {/* Key Service Highlights */}
            {(product.warrantyPeriod ||
              product.installationInfo ||
              product.deliveryInfo) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                {product.warrantyPeriod && (
                  <div className="rounded-xl border border-slate-200 p-3 flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">Warranty</p>
                      <p className="text-slate-600">{product.warrantyPeriod}</p>
                    </div>
                  </div>
                )}
                {product.deliveryInfo && (
                  <div className="rounded-xl border border-slate-200 p-3 flex items-start gap-2.5">
                    <Truck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">Delivery</p>
                      <p className="text-slate-600">{product.deliveryInfo}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Specifications & Detailed Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Technical Specifications */}
          {baseSpecs.length > 0 && (
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5">
                <h2 className="text-base font-bold text-slate-900">
                  Technical Specifications
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {baseSpecs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-1 px-5 py-3 text-sm"
                  >
                    <span className="font-semibold text-slate-600">
                      {spec.key}
                    </span>
                    <span className="text-slate-900 font-medium">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warranty, Guarantee & Lifecycle Support */}
          <div
            className={`${
              baseSpecs.length > 0 ? "lg:col-span-6" : "lg:col-span-12"
            } space-y-6`}
          >
            {(product.warrantyPeriod ||
              product.guaranteeInfo ||
              product.serviceConditions ||
              product.afterSalesService) && (
              <div className="rounded-2xl border border-slate-200 p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  Warranty &amp; Guarantee
                </h2>
                <ul className="space-y-2 text-sm text-slate-700">
                  {product.warrantyPeriod && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Warranty:</strong> {product.warrantyPeriod}
                      </span>
                    </li>
                  )}
                  {product.guaranteeInfo && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Guarantee:</strong> {product.guaranteeInfo}
                      </span>
                    </li>
                  )}
                  {product.serviceConditions && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Service Conditions:</strong>{" "}
                        {product.serviceConditions}
                      </span>
                    </li>
                  )}
                  {product.afterSalesService && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>After-Sales Support:</strong>{" "}
                        {product.afterSalesService}
                      </span>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {(product.installationInfo ||
              product.maintenanceInfo ||
              product.deliveryInfo) && (
              <div className="rounded-2xl border border-slate-200 p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-red-600" />
                  Installation, Maintenance &amp; Delivery
                </h2>
                <ul className="space-y-2 text-sm text-slate-700">
                  {product.installationInfo && (
                    <li>
                      <strong>Installation:</strong> {product.installationInfo}
                    </li>
                  )}
                  {product.maintenanceInfo && (
                    <li>
                      <strong>Maintenance:</strong> {product.maintenanceInfo}
                    </li>
                  )}
                  {product.deliveryInfo && (
                    <li>
                      <strong>Delivery:</strong> {product.deliveryInfo}
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Rich Description */}
        {product.fullDescriptionHtml && (
          <div className="rounded-2xl border border-slate-200 p-6 sm:p-8 bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Product Overview &amp; Engineering Details
            </h2>
            <div
              className="rich-content"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(product.fullDescriptionHtml),
              }}
            />
          </div>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <div className="pt-6 border-t border-slate-200 space-y-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Related Solutions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
