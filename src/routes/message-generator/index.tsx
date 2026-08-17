import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Copy, RefreshCw } from "lucide-react";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { generateContent } from "@/lib/ai.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/message-generator/")({
  component: MessageGenerator,
});

function MessageGenerator() {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const generate = useServerFn(generateContent);

  const handleGenerate = async () => {
    if (!transcript.trim()) {
      toast.error("Please paste a YouTube transcript first.");
      return;
    }

    setLoading(true);
    try {
      const { output } = await generate({ data: { inputText: transcript, type: "message" } });
      setResult(output);
      toast.success("Message generated!");
    } catch (error: any) {
      toast.error(error.message || "Failed to generate message");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard!");
  };

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Personalized Message Generator</h1>
          <p className="text-muted-foreground mt-2">Paste a YouTube transcript below to generate a custom outreach message.</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <Textarea
              placeholder="Paste YouTube video transcript here..."
              className="min-h-[200px] resize-none"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
            />
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={loading} className="w-full sm:w-auto">
              {loading ? "Generating..." : "Generate Message"}
            </Button>
          </CardFooter>
        </Card>

        {result && (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Generated Message</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-white p-4 rounded-md border text-sm whitespace-pre-wrap leading-relaxed">
                {result}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard} className="gap-2">
                <Copy className="w-4 h-4" /> Copy
              </Button>
              <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading} className="gap-2">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Regenerate
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </SidebarLayout>
  );
}
