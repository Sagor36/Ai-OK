import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Copy, CopyCheck } from "lucide-react";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { generateContent } from "@/lib/ai.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/comment-generator/")({
  component: CommentGenerator,
});

function CommentGenerator() {
  const [caption, setCaption] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const generate = useServerFn(generateContent);

  const handleGenerate = async () => {
    if (!caption.trim()) {
      toast.error("Please paste a post caption first.");
      return;
    }

    setLoading(true);
    try {
      const { output } = await generate({ data: { inputText: caption, type: "comment" } });
      const commentList = output
        .split("\n")
        .filter((c: string) => c.trim().startsWith("Comment:"))
        .map((c: string) => c.replace("Comment:", "").trim());
      setComments(commentList);
      toast.success("Comments generated!");
    } catch (error: any) {
      toast.error(error.message || "Failed to generate comments");
    } finally {
      setLoading(false);
    }
  };

  const copyComment = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied!");
  };

  const copyAll = () => {
    navigator.clipboard.writeText(comments.join("\n\n"));
    toast.success("All comments copied!");
  };

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Comment Generator</h1>
          <p className="text-muted-foreground mt-2">Paste your post caption to get 10 natural, positive comments.</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <Textarea
              placeholder="Paste your post caption here..."
              className="min-h-[150px] resize-none"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={loading} className="w-full sm:w-auto">
              {loading ? "Generating..." : "Generate Comments"}
            </Button>
          </CardFooter>
        </Card>

        {comments.length > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {comments.map((comment, index) => (
                <Card key={index} className="flex items-center justify-between p-4 bg-white hover:bg-muted transition-colors group">
                  <p className="text-sm flex-1 pr-4">{comment}</p>
                  <Button variant="ghost" size="icon" onClick={() => copyComment(comment)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </Card>
              ))}
            </div>
            <Button onClick={copyAll} variant="outline" className="w-full gap-2">
              <CopyCheck className="w-4 h-4" /> Copy All Comments
            </Button>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
