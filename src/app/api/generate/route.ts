// src/app/api/generate/route.ts
import { NextResponse } from "next/server";
import OpenAI from "openai";
import JSZip from "jszip";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, projectName, options } = body;

    console.log("🚀 Received prompt:", prompt);

    // 1️⃣ Generate website HTML with OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a professional web developer. Generate clean, production-ready HTML, CSS, and JS files based on the user's prompt. Do not include explanations. Include TailwindCSS if requested.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const htmlContent = completion.choices[0]?.message?.content || "";
    if (!htmlContent) throw new Error("No HTML returned from OpenAI");

    console.log("✅ HTML generated successfully");

    // 2️⃣ Create a ZIP file containing the HTML and CSS
    const zip = new JSZip();
    zip.file("index.html", htmlContent);
    if (options?.tailwind) {
      zip.file(
        "tailwind.css",
        "@tailwind base;\n@tailwind components;\n@tailwind utilities;"
      );
    }

    const zipData = await zip.generateAsync({ type: "base64" });

    // 3️⃣ Return both: previewable HTML + downloadable ZIP
    return NextResponse.json({
      html: htmlContent,
      zip: zipData,
      projectName: projectName || "boltai-project",
    });
  } catch (err: any) {
    console.error("❌ Error in /api/generate:", err);
    return NextResponse.json(
      { error: "Server error: " + String(err.message || err) },
      { status: 500 }
    );
  }
}
