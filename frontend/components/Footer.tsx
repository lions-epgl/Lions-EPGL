import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  FacebookIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/frontend/components/SocialIcons";
import type { CompanySettingsDTO, ProductCategoryDTO } from "@/types";

export function Footer({
  settings,
  categories,
}: {
  settings: CompanySettingsDTO;
  categories: ProductCategoryDTO[];
}) {
  const year = new Date().getFullYear();
  const whatsappClean = settings.whatsappNumber?.replace(/[^\d]/g, "");

  return (
    <footer className="bg-[#012433] text-slate-200 border-t-4 border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Company Info */}
          <div className="space-y-4">
            <Link href="/" className="inline-block bg-white rounded-xl p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.logoUrl || "/images/logo.svg"}
                alt={settings.companyName}
                className="h-9 max-w-[180px] w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.footerDescription}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="rounded-lg bg-emerald-900/80 p-2 text-emerald-100 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-lg bg-emerald-900/80 p-2 text-emerald-100 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </a>
              )}
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="rounded-lg bg-emerald-900/80 p-2 text-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="rounded-lg bg-emerald-900/80 p-2 text-emerald-100 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <YoutubeIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "About Company", href: "/about" },
                { label: "Mission & Vision", href: "/mission-vision" },
                { label: "Our Team Members", href: "/team" },
                { label: "Happy Clients", href: "/clients" },
                { label: "All Products", href: "/products" },
                { label: "Engineering Blog", href: "/blog" },
                { label: "Contact Us", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-300 hover:text-emerald-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Product Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/products/${cat.slug}`}
                    className="text-slate-300 hover:text-emerald-300 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact Information
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-red-400 shrink-0 mt-1" />
                <span>{settings.address}</span>
              </li>
              {settings.phoneNumbers?.map((phone) => (
                <li key={phone} className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="hover:text-white transition-colors"
                  >
                    {phone}
                  </a>
                </li>
              ))}
              {settings.emails?.map((email) => (
                <li key={email} className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-white transition-colors"
                  >
                    {email}
                  </a>
                </li>
              ))}
              {settings.officeHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-emerald-400 shrink-0 mt-1" />
                  <span>{settings.officeHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-900/70 bg-[#011c27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p className="text-center md:text-left">
            &copy; {year} {settings.companyName}. All rights reserved.
          </p>
          <p className="text-center">
            Designed &amp; Developed by{" "}
            <a
              href="https://www.codelimes.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-white font-semibold transition-colors"
            >
              www.codelimes.com
            </a>
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
