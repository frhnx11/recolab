import { NextRequest, NextResponse } from "next/server";
import { searchAuthors } from "@/lib/openalex/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results = await searchAuthors(query);

    return NextResponse.json({ results });
  } catch (error) {
    console.error("OpenAlex search error:", error);
    return NextResponse.json(
      { error: "Failed to search OpenAlex" },
      { status: 500 }
    );
  }
}
