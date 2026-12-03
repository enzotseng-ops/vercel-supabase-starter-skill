"use client";

import { useActionState } from "react";
import { postMessage, type FormState } from "@/app/actions";

const initialState: FormState = {
  error: null,
  success: false,
  values: { name: "", content: "" },
};

export function MessageForm() {
  const [state, formAction, pending] = useActionState(
    postMessage,
    initialState,
  );

  return (
    // React 送出後會自動重設表單，欄位回到 defaultValue：成功時為空，失敗時保留輸入
    <form
      action={formAction}
      className="flex flex-col gap-4"
    >
      <label className="flex flex-col gap-1 text-sm font-medium">
        名字
        <input
          name="name"
          defaultValue={state.values.name}
          required
          maxLength={50}
          className="rounded border border-zinc-300 px-3 py-2 font-normal dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        留言
        <textarea
          name="content"
          defaultValue={state.values.content}
          required
          maxLength={500}
          rows={4}
          className="rounded border border-zinc-300 px-3 py-2 font-normal dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-zinc-900 px-5 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "送出中…" : "送出"}
      </button>
    </form>
  );
}
