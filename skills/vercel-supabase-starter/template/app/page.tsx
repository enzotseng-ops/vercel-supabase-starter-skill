import { Suspense } from "react";
import { LatestMessages } from "@/components/latest-messages";
import { MessageForm } from "@/components/message-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-4 py-10">
      <h1 className="text-3xl font-bold">留言板</h1>
      <MessageForm />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">最新留言</h2>
        <Suspense fallback={<p className="text-zinc-500">載入中…</p>}>
          <LatestMessages />
        </Suspense>
      </section>
    </main>
  );
}
