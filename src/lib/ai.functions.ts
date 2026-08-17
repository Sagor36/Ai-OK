import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const generationSchema = z.object({
  inputText: z.string().min(3),
  type: z.enum(["message", "comment", "keyword"]),
});

export const generateContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => generationSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Check if user is approved
    const { data: profile } = await supabase
      .from("profiles")
      .select("status, expires_at")
      .eq("id", userId)
      .single();

    if (profile?.status !== "approved") {
      throw new Error("Account is pending approval or suspended.");
    }

    if (profile?.expires_at && new Date(profile.expires_at) < new Date()) {
      await supabase.from("profiles").update({ status: "suspended", expires_at: null }).eq("id", userId);
      throw new Error("Your access period has expired. Please contact admin for renewal.");
    }

    // The API only accepts the prompt via the URL query string, and the host
    // rejects very long URLs (HTTP 414). So we trim the user input to a safe size.
    const MAX_URL_LENGTH = 1800;
    const buildPrompt = (input: string) => {
      if (data.type === "message") {
        return `You are a YouTube outreach specialist. Based on the following video transcript, fill in the placeholders in this template.

Template:
"Hi there! Just watched your recent video about <Main Topic>, and I really enjoyed <Specific thing you liked>. Your content and video quality are great, and I believe your channel has a lot of potential to grow further.

I work as a YouTube SEO Specialist, and while watching, I noticed 2-3 quick optimization opportunities that could help improve your video's visibility and reach.

No pitch or obligation at all-if you're open to it, I'd be happy to share the ideas here."

Transcript:
"${input}"

Rules: Replace <Main Topic> with what the video is about. Replace <Specific thing you liked> with a specific detail from the transcript. Keep the rest exactly as is. Output ONLY the final message.`;
      }
      if (data.type === "keyword") {
        return `You are an SEO and Keyword Research expert. Based on the keyword "${input}", generate 20+ deeply researched, high-potential related keywords, long-tail variations, and search intent insights.

For each keyword, provide:
1. The keyword phrase
2. Search intent (Informational / Navigational / Transactional / Commercial)
3. A brief note on why it is valuable

Output them as a clean numbered list.`;
      }
      return `You are a social media engagement expert. Based on this caption, generate 10 unique, natural, positive, and promotion-oriented comments that show appreciation.

Caption:
"${input}"

Output the 10 comments, each on a new line, starting with "Comment: ".`;
    };

    const apiUrl = `https://rgbboys1-001-site1.ctempurl.com/gpt.php`;

    // Shrink the input until the encoded URL fits within the server's limit
    let input = data.inputText.replace(/\s+/g, " ").trim();
    let fullUrl = `${apiUrl}?q=${encodeURIComponent(buildPrompt(input))}`;
    while (fullUrl.length > MAX_URL_LENGTH && input.length > 100) {
      input = input.slice(0, Math.floor(input.length * 0.85)).trim();
      fullUrl = `${apiUrl}?q=${encodeURIComponent(buildPrompt(input))}`;
    }

    console.log("Calling AI API. URL length:", fullUrl.length);

    const fetchResponse = await fetch(fullUrl, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*"
      }
    });
    
    const responseText = await fetchResponse.text();
    
    // Clean up PHP warnings if they appear in the response
    let cleanResponse = responseText;
    if (responseText.includes("<b>Warning</b>")) {
      // Try to extract just the JSON part if PHP warnings are prefixed
      const jsonMatch = responseText.match(/\{.*\}/);
      if (jsonMatch) {
        cleanResponse = jsonMatch[0];
      }
    }
    
    let outputText = "";
    try {
      // JSON responses might be prefixed with PHP warnings
      const jsonResponse = JSON.parse(cleanResponse);
      if (jsonResponse.message) {
        outputText = jsonResponse.message;
      } else if (jsonResponse.error) {
        console.error("API Error Field:", jsonResponse.error);
        // If it's an "Invalid prompt" error but we actually got some text before the error, 
        // it might be a partial response or a weird API quirk.
      }
    } catch (e) {
      console.log("JSON parse failed, checking if response is plain text...");
      // If parsing fails, the response might just be the text message itself
      // We strip HTML tags just in case
      const stripped = responseText.replace(/<[^>]*>/g, "").trim();
      if (stripped && !stripped.includes("Undefined array key") && !stripped.includes("Invalid prompt")) {
        outputText = stripped;
      }
    }

    // Final fallback: if outputText is still empty, let's try to extract it from the raw response
    // if it contains the template strings
    if (!outputText && responseText.includes("Hi there!")) {
       const match = responseText.match(/"Hi there!.*?"/s);
       if (match) {
         outputText = match[0].replace(/^"|"$/g, '');
       }
    }

    if (!outputText) {
      console.error("AI API failed. Status:", fetchResponse.status, "Raw:", responseText);
      throw new Error(`AI generation failed: The server returned an invalid response.`);
    }

    // Save to history
    await supabase.from("generations").insert({
      user_id: userId,
      input_text: data.inputText,
      output_text: outputText,
      type: data.type,
    });

    return { output: outputText };
  });
