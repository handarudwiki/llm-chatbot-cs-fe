export function LoadingIndicator() {
  return (
    <div className="flex items-center self-start px-4 py-3" role="status" aria-label="Loading response">
      <div className="flex gap-1">
        <span className="size-2 rounded-full bg-text opacity-50 animate-[bounce-dot_1.4s_ease-in-out_-0.32s_infinite]" />
        <span className="size-2 rounded-full bg-text opacity-50 animate-[bounce-dot_1.4s_ease-in-out_-0.16s_infinite]" />
        <span className="size-2 rounded-full bg-text opacity-50 animate-[bounce-dot_1.4s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
