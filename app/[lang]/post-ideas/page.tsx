import { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "../dictionaries";
import { getAllPostIdeas, DbPostIdea } from "@/lib/turso";
import { INITIAL_POST_IDEAS } from "./ideas-data";
import PostIdeasDashboard from "./PostIdeasDashboard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isFr = lang === "fr";

  return {
    title: isFr
      ? "300 Idées de Posts & Pipeline Technique — Inefable Koumba"
      : "300 Engineering Post Ideas & Content Engine — Inefable Koumba",
    description: isFr
      ? "300 idées de posts d'ingénierie avancée issues de Koyeba Mobile, MyBGR et VoltenAI avec suivi de statut de publication via Turso SQL."
      : "300 production-grade technical post ideas across Koyeba Mobile, MyBGR, and VoltenAI with live Turso SQL status tracking.",
    robots: "noindex, nofollow",
  };
}

export default async function PostIdeasPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  let ideas: DbPostIdea[] = [];
  try {
    ideas = await getAllPostIdeas();
    if (ideas.length === 0) {
      ideas = INITIAL_POST_IDEAS;
    }
  } catch (err) {
    console.error("Failed to load post ideas from Turso in Server Component:", err);
    ideas = INITIAL_POST_IDEAS;
  }

  return (
    <PostIdeasDashboard
      initialIdeas={ideas}
      locale={lang as "en" | "fr"}
    />
  );
}
