import { Mail, Megaphone, Phone } from "lucide-react";
import type { AnnouncementDTO } from "@/types";

export function AnnouncementBar({ items }: { items: AnnouncementDTO[] }) {
  if (!items || items.length === 0) return null;

  const renderItem = (item: AnnouncementDTO, keyPrefix: string) => {
    if (item.type === "phone") {
      const telHref =
        item.link || `tel:${(item.value || item.text).replace(/\s+/g, "")}`;
      return (
        <a
          key={`${keyPrefix}-${item._id}`}
          href={telHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:text-white transition-colors shrink-0"
        >
          <Phone className="h-3.5 w-3.5 text-red-400" />
          <span>{item.text}</span>
        </a>
      );
    }

    if (item.type === "email") {
      const mailHref = item.link || `mailto:${item.value || item.text}`;
      return (
        <a
          key={`${keyPrefix}-${item._id}`}
          href={mailHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:text-white transition-colors shrink-0"
        >
          <Mail className="h-3.5 w-3.5 text-red-400" />
          <span>{item.text}</span>
        </a>
      );
    }

    return (
      <span
        key={`${keyPrefix}-${item._id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-white shrink-0"
      >
        <Megaphone className="h-3.5 w-3.5 text-red-400" />
        <span>{item.text}</span>
      </span>
    );
  };

  return (
    <div className="w-full bg-[#094826] text-white border-b border-emerald-900 overflow-hidden marquee-container">
      <div className="py-2 flex items-center">
        <div className="animate-marquee-rtl items-center gap-8 whitespace-nowrap">
          <div className="flex items-center gap-8 px-4">
            {items.map((item) => renderItem(item, "a"))}
          </div>
          <div className="flex items-center gap-8 px-4" aria-hidden="true">
            {items.map((item) => renderItem(item, "b"))}
          </div>
        </div>
      </div>
    </div>
  );
}
