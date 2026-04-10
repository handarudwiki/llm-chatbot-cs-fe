import { useState, type FormEvent } from 'react';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <form className="flex gap-2 border-t border-border bg-white px-4 py-3 dark:bg-[#16171d]" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your message..."
        disabled={disabled}
        aria-label="Chat message"
        className="flex-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-[15px] text-text-heading outline-none focus:border-accent-border dark:bg-[#16171d]"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="rounded-lg bg-accent px-5 py-2.5 text-[15px] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Send
      </button>
    </form>
  );
}
