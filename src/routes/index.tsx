import { createFileRoute } from "@tanstack/react-router";

import { SocraticGame } from "@/components/game/SocraticGame";

const title = "Mê Cung Tư Duy — Phá Khóa Socratic";
const description =
  "Màn 1: Có nên cấm học sinh dùng điện thoại trong giờ ra chơi? Trả lời các câu hỏi vặn để mở 3 ổ khóa và giữ điểm Tự Chủ.";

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
  return <SocraticGame />;
}
