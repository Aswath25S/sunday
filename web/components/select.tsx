"use client";
import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown } from "lucide-react";

// Keep option content and values at the call site; share menu behavior everywhere.
export function Select({
  children,
  value,
  onChange,
  disabled,
  "aria-label": label,
}: {
  children: ReactNode;
  value: string;
  disabled?: boolean;
  "aria-label": string;
  onChange: (event: { target: { value: string } }) => void;
}) {
  const options = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const props = child.props as {
        value?: string | number;
        children: ReactNode;
      };
      const text = Children.toArray(props.children).join("");
      return { value: String(props.value ?? text), text };
    });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [above, setAbove] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const show = () => {
    setActive(selected);
    const bounds = root.current?.getBoundingClientRect();
    setAbove(
      !!bounds && window.innerHeight - bounds.bottom < 280 && bounds.top > 280,
    );
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(`${id}-${active}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);
  const choose = (index: number) => {
    if (!options[index]) return;
    onChange({ target: { value: options[index].value } });
    setOpen(false);
    trigger.current?.focus();
  };
  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (
      ["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)
    ) {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      if (event.key === "Enter" || event.key === " ") choose(active);
      else
        setActive((index) =>
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? options.length - 1
              : (index +
                  (event.key === "ArrowDown" ? 1 : -1) +
                  options.length) %
                options.length,
        );
    } else if (event.key.length === 1) {
      const index = options.findIndex((option) =>
        option.text.toLowerCase().startsWith(event.key.toLowerCase()),
      );
      if (index >= 0) {
        if (!open) show();
        setActive(index);
      }
    }
  };
  return (
    <span className="select-control" ref={root}>
      <button
        type="button"
        ref={trigger}
        title={options[selected]?.text || label}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup="listbox"
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        disabled={disabled}
        className="select-trigger"
        onKeyDown={keys}
        onClick={() => (open ? setOpen(false) : show())}
      >
        <span>{options[selected]?.text || label}</span>
        <ChevronDown size={16} className={open ? "is-open" : ""} />
      </button>
      <span
        id={id}
        role="listbox"
        aria-label={label}
        inert={!open}
        aria-hidden={!open}
        className={`select-menu ${open ? "is-open" : ""} ${above ? "above" : ""}`}
      >
        {options.map((option, index) => (
          <span
            role="option"
            id={`${id}-${index}`}
            key={option.value}
            aria-selected={option.value === value}
            className={index === active ? "active" : ""}
            onPointerMove={() => setActive(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
          >
            <span>{option.text}</span>
            {option.value === value && <Check size={16} />}
          </span>
        ))}
      </span>
    </span>
  );
}
