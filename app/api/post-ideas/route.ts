import { NextRequest, NextResponse } from "next/server";
import { getAllPostIdeas, updatePostIdeaStatus, PostIdeaStatus } from "@/lib/turso";
import { INITIAL_POST_IDEAS } from "@/app/[lang]/post-ideas/ideas-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ideas = await getAllPostIdeas();
    if (ideas.length === 0) {
      return NextResponse.json({ success: true, ideas: INITIAL_POST_IDEAS, source: "fallback" });
    }
    return NextResponse.json({ success: true, ideas, source: "turso" });
  } catch (error) {
    console.error("Failed to fetch post ideas from Turso:", error);
    return NextResponse.json({
      success: true,
      ideas: INITIAL_POST_IDEAS,
      source: "fallback",
      error: String(error),
    });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, notes, published_url } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing required 'id' parameter" },
        { status: 400 }
      );
    }

    const updated = await updatePostIdeaStatus(id, {
      status: status as PostIdeaStatus | undefined,
      notes: notes !== undefined ? String(notes) : undefined,
      published_url: published_url !== undefined ? String(published_url) : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Idea with id '${id}' not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, idea: updated });
  } catch (error) {
    console.error("Failed to update post idea in Turso:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
