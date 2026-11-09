"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Native modal supplies focus containment and makes background content inert. */
export function Dialog({
  open,
  onClose,
  label,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const content = useRef(children);
  if (open) content.current = children;
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || (!open && !dialog.open)) return;
    let timer: ReturnType<typeof setTimeout>;
    let frame = 0;
    if (open) {
      setMounted(true);
      dialog.showModal();
      const priorOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      frame = requestAnimationFrame(() => setVisible(true));
      return () => {
        cancelAnimationFrame(frame);
        document.body.style.overflow = priorOverflow;
      };
    }
    setVisible(false);
    // Use the same duration token as CSS, including a zero-delay reduced-motion path.
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--dur-fast",
          ),
        ) || 180;
    timer = setTimeout(() => {
      dialog.close();
      setMounted(false);
    }, duration);
    return () => clearTimeout(timer);
  }, [open]);
  return (
    <dialog
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const nodes = ref.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]',
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      ref={ref}
      aria-label={label}
      aria-modal="true"
      className={`shared-dialog modal ${className} ${visible ? "is-open" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        close.current();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const box = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
          )
            close.current();
        }
      }}
    >
      {open || mounted ? content.current : null}
    </dialog>
  );
}
