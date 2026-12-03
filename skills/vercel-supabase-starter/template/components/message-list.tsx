import type { Message } from "@/lib/messages";

const formatter = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  dateStyle: "medium",
  timeStyle: "short",
});

export function MessageList({ messages }: { messages: Message[] | null }) {
  if (messages === null) {
    return <p className="text-red-600">暫時無法載入留言，請稍後再試</p>;
  }
  if (messages.length === 0) {
    return <p className="text-zinc-500">還沒有留言，來當第一個吧！</p>;
  }
  return (
    <ul className="flex flex-col gap-4">
      {messages.map((m) => (
        <li
          key={m.id}
          className="rounded border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-semibold break-all">{m.name}</span>
            <time className="shrink-0 text-xs text-zinc-500">
              {formatter.format(new Date(m.created_at))}
            </time>
          </div>
          <p className="mt-2 whitespace-pre-wrap break-words">{m.content}</p>
        </li>
      ))}
    </ul>
  );
}
