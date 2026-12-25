import { getPublicBlog } from "@/app/[locale]/blogs/blogs.server";
import { renderBlogOgCard } from "@/app/api/og/blog/blogOgCard";

/** Share card for one post: GET /api/og/blog/:slug */
export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/og/blog/[slug]">,
) {
  const { slug } = await params;
  const blog = await getPublicBlog(slug);
  if (!blog) return new Response("Not found", { status: 404 });

  return renderBlogOgCard({
    title: blog.title,
    eyebrow: blog.category.name,
    footer: blog.readMinutes ? `${blog.readMinutes} min read` : undefined,
  });
}
