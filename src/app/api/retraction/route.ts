import { NextRequest, NextResponse } from "next/server";

/**
 * CrossRef Retraction Check API
 *
 * Checks if a paper has been retracted using the CrossRef API.
 * In production, this would query the CrossRef REST API and
 * maintain a local cache of retraction statuses.
 */

interface RetractionStatus {
  doi: string;
  isRetracted: boolean;
  retractionDate?: string;
  retractionReason?: string;
  retractionNotice?: string;
  source: string;
  checkedAt: string;
}

// Mock retraction database (in production, use CrossRef API)
const retractionDb: Record<string, RetractionStatus> = {
  "10.1016/S0140-6736(97)11096-0": {
    doi: "10.1016/S0140-6736(97)11096-0",
    isRetracted: true,
    retractionDate: "2010-02-02",
    retractionReason:
      "Data fabrication and ethical violations. The claims linking MMR vaccine to autism were found to be fraudulent.",
    retractionNotice: "https://doi.org/10.1016/S0140-6736(10)60175-4",
    source: "CrossRef",
    checkedAt: new Date().toISOString(),
  },
  "10.1126/science.aaa8685": {
    doi: "10.1126/science.aaa8685",
    isRetracted: true,
    retractionDate: "2015-05-28",
    retractionReason:
      "LaCour admitted to fabricating survey data. The original findings could not be reproduced.",
    retractionNotice: "https://doi.org/10.1126/science.aac6638",
    source: "CrossRef",
    checkedAt: new Date().toISOString(),
  },
};

async function checkCrossRef(doi: string): Promise<RetractionStatus> {
  // Check local cache first
  if (retractionDb[doi]) {
    return retractionDb[doi];
  }

  // In production, query CrossRef API:
  // const response = await fetch(`https://api.crossref.org/works/${doi}`);
  // const data = await response.json();
  // Check if data.message.update-to exists with type "retraction"

  return {
    doi,
    isRetracted: false,
    source: "CrossRef",
    checkedAt: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { doi, dois } = body as {
      doi?: string;
      dois?: string[];
    };

    // Single DOI check
    if (doi) {
      const status = await checkCrossRef(doi);
      return NextResponse.json(status);
    }

    // Batch DOI check
    if (dois && Array.isArray(dois)) {
      if (dois.length > 100) {
        return NextResponse.json(
          { error: "Maximum 100 DOIs per batch request" },
          { status: 400 }
        );
      }

      const results = await Promise.all(dois.map(checkCrossRef));
      const retractedCount = results.filter((r) => r.isRetracted).length;

      return NextResponse.json({
        results,
        summary: {
          total: results.length,
          retracted: retractedCount,
          clean: results.length - retractedCount,
        },
      });
    }

    return NextResponse.json(
      { error: "Provide 'doi' (string) or 'dois' (string[])" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Retraction check error:", error);
    return NextResponse.json(
      { error: "Retraction check failed" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const doi = request.nextUrl.searchParams.get("doi");

  if (!doi) {
    return NextResponse.json(
      { error: "DOI query parameter required" },
      { status: 400 }
    );
  }

  const status = await checkCrossRef(doi);
  return NextResponse.json(status);
}
