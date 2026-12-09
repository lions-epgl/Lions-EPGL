import { requireModulePage } from "@/admin/layouts/requireModulePage";
import { BlogsModule } from "@/admin/modules/BlogsModule";

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  await requireModulePage("blogs");
  return <BlogsModule />;
}
