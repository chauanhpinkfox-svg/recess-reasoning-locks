import { BookOpenText, ExternalLink } from "lucide-react";
import { GameButton } from "@/components/game/GameButton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { referenceReadingPrompt, referencesForTopic } from "@/lib/reference-sources";

export function ReferencePanel({ topic, level }: { topic: string; level: number }) {
  const sources = referencesForTopic(topic);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <GameButton tone="plain" className="w-full px-3 text-sm">
          <BookOpenText aria-hidden className="size-4 shrink-0" /> Tài liệu tham khảo
          {sources.length > 0 && <span className="rounded-full bg-secondary px-2 text-xs">{sources.length}</span>}
        </GameButton>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border-2 border-card p-5 sm:rounded-3xl">
        <DialogHeader className="pr-6">
          <DialogTitle className="font-display text-xl">Tài liệu tham khảo</DialogTitle>
          <DialogDescription>Đọc để tự củng cố lập luận · Không trừ điểm Tự Chủ</DialogDescription>
        </DialogHeader>
        <p className="text-sm font-bold break-words">{topic}</p>
        <p className="rounded-2xl bg-mint/30 p-3 text-sm text-mint-foreground">{referenceReadingPrompt(level)}</p>
        {sources.length > 0 ? (
          <div className="space-y-3">
            {sources.map(source => (
              <article key={source.url} className="space-y-2 rounded-2xl border-2 border-input bg-card p-3">
                <h3 className="font-bold text-sm">{source.title}</h3>
                <p className="text-xs text-muted-foreground">{source.publisher} · {source.year} · {source.language}</p>
                <p className="text-sm leading-relaxed">{source.summary}</p>
                <p className="text-xs leading-relaxed text-muted-foreground"><strong>Lưu ý:</strong> {source.limitation}</p>
                <a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="inline-flex items-center gap-1.5 rounded-lg px-1 py-2 text-sm font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
                  Đọc nguồn gốc<span className="sr-only">: {source.title} (mở tab mới)</span><ExternalLink aria-hidden className="size-3.5" />
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border-2 border-input bg-card p-3 text-sm">
            <p className="font-bold">Chưa có nguồn đã đối chiếu cho đề tự nhập này.</p>
            <p>Hãy tra sách giáo khoa, tác phẩm gốc hoặc thư viện theo từ khóa chính của đề. Ghi lại tên tác giả, năm và đường dẫn trước khi dùng dẫn chứng; không coi một kết quả tìm kiếm là bằng chứng.</p>
          </div>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">Tóm tắt tiếng Việt do game biên soạn từ nguồn đã đối chiếu, không phải trích nguyên văn hay tìm kiếm trực tiếp. Ưu tiên tài liệu có thể kiểm chứng, nêu cả giới hạn; không nguồn nào bảo đảm trung lập tuyệt đối. Đối chiếu thêm góc nhìn khác và tự viết kết luận của bạn.</p>
      </DialogContent>
    </Dialog>
  );
}