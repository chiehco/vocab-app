import { speak } from "../lib/speech";

export default function SpeakerButton({
  text,
  className = "",
  children,
}: {
  text: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        speak(text);
      }}
      aria-label={`唸出 ${text}`}
      className={`rounded-full p-1.5 text-xl leading-none active:bg-blue-100 ${className}`}
    >
      {children ?? '🔊'}
    </button>
  );
}
