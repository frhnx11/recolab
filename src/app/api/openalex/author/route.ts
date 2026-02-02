import { NextRequest, NextResponse } from "next/server";
import { getAuthor } from "@/lib/openalex/client";
import { transformAuthorData, transformAffiliations } from "@/lib/openalex/import";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Author ID is required" },
        { status: 400 }
      );
    }

    const author = await getAuthor(id);
    const transformedAuthor = transformAuthorData(author);
    const affiliations = transformAffiliations(author);

    return NextResponse.json({
      author: transformedAuthor,
      affiliations,
    });
  } catch (error) {
    console.error("OpenAlex author fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch author from OpenAlex" },
      { status: 500 }
    );
  }
}
