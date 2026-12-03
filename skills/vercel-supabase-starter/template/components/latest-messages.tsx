import { connection } from "next/server";
import { fetchLatestMessages } from "@/lib/messages";
import { MessageList } from "@/components/message-list";

// connection() 讓此元件於每次請求時才執行，不會在 build 時預先渲染
export async function LatestMessages() {
  await connection();
  const messages = await fetchLatestMessages();
  return <MessageList messages={messages} />;
}
