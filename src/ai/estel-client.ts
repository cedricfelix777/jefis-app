export async function askEstel(prompt: string): Promise<string> {
  try {
    const response = await fetch("/api/estel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "API Error");
    return data.text || "";
  } catch (err: any) {
    console.error("askEstel failed:", err);
    return "Failed to communicate with ESTEL API";
  }
}

export async function generateQueryEmbedding(text: string): Promise<number[]> {
  try {
    const textOut = await askEstel(`Generate query embedding representation for: ${text}`);
    return [];
  } catch {
    return [];
  }
}

export async function detectSearchIntent(query: string): Promise<{ intent: string }> {
  try {
    const textOut = await askEstel(`Analyze intent for search query: ${query}`);
    return { intent: textOut };
  } catch {
    return { intent: "general" };
  }
}

export async function moderateContent(content: string): Promise<{ safe: boolean }> {
  try {
    const textOut = await askEstel(`Moderate content and respond SAFE or UNSAFE: ${content}`);
    return { safe: !textOut.includes("UNSAFE") };
  } catch {
    return { safe: true };
  }
}

export async function suggestBio(userProfile?: any): Promise<string> { return "Building the future with Jefis!"; }
