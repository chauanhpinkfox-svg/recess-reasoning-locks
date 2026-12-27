import { createFileRoute } from "@tanstack/react-router";

import { Arena } from "@/components/game/Arena";

const title = "Đấu Trường Tư Duy — Chơi để nghĩ sâu";
const description =
  "Chọn chế độ Phá Án Đời Thường hoặc Giải Mã Bài Học, tự nhập đề rồi vượt 3 level Khởi Động, Đảo Chiều, Trùm Cuối cùng chú cú Cú Soi.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Arena />;
}
