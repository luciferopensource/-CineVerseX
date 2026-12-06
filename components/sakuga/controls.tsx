"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import type {
  SakugaButtonElement,
  SakugaCheckboxElement,
  SakugaInputElement,
  SakugaProgressElement,
  SakugaRadioElement,
  SakugaRatingElement,
  SakugaSliderElement,
  SakugaTabsElement,
  SakugaToggleElement,
} from "./types";
import { cn } from "@/lib/utils";

interface CommonProps {
  className?: string;
  style?: CSSProperties;
}

type SakugaNode = HTMLElement & Record<string, unknown>;

function useNativeEvent<T extends HTMLElement>(
  ref: RefObject<T | null>,
  type: string,
  handler?: (event: Event) => void,
) {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const listener = (event: Event) => latest.current?.(event);
    node.addEventListener(type, listener);
    return () => node.removeEventListener(type, listener);
  }, [ref, type]);
}

/**
 * Set a stateful property on a custom element only once it is defined, and
 * only when the value actually differs. This keeps React state and the
 * element's documented properties in sync without fighting user input.
 */
function useSakugaProperty<T extends HTMLElement>(
  ref: RefObject<T | null>,
  tag: string,
  property: string,
  value: unknown,
) {
  useEffect(() => {
    let live = true;
    const apply = () => {
      const node = ref.current as SakugaNode | null;
      if (!node || !live) return;
      if (node[property] === value) return;
      node[property] = value;
    };
    if (typeof customElements !== "undefined" && customElements.get(tag)) apply();
    else if (typeof customElements !== "undefined") {
      void customElements.whenDefined(tag).then(apply).catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [ref, tag, property, value]);
}

/* ------------------------------------------------------------------ button */

export interface SakugaButtonHandle {
  done: (hold?: number) => void;
  impact: () => void;
}

export interface SakugaButtonProps extends CommonProps {
  children: ReactNode;
  variant?: "primary" | "secondary";
  type?: "button" | "submit";
  disabled?: boolean;
  onPress?: () => void;
}

export const SakugaButton = forwardRef<SakugaButtonHandle, SakugaButtonProps>(
  function SakugaButton({ children, variant = "primary", type = "button", disabled, onPress, className, style }, ref) {
    const node = useRef<SakugaButtonElement>(null);
    useSakugaProperty(node, "sakuga-button", "disabled", Boolean(disabled));
    useNativeEvent(node, "click", onPress);
    useImperativeHandle(
      ref,
      () => ({
        done: (hold?: number) => node.current?.done(hold),
        impact: () => node.current?.impact(),
      }),
      [],
    );
    return (
      <sakuga-button
        ref={node}
        variant={variant}
        type={type}
        disabled={disabled ? "" : undefined}
        className={cn("sk-btn", className)}
        style={style}
      >
        {children}
      </sakuga-button>
    );
  },
);

export const SakugaSecondaryButton = forwardRef<SakugaButtonHandle, Omit<SakugaButtonProps, "variant">>(
  function SakugaSecondaryButton(props, ref) {
    return <SakugaButton ref={ref} variant="secondary" {...props} />;
  },
);

/* ------------------------------------------------------------------ toggle */

export interface SakugaToggleProps extends CommonProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  name?: string;
  value?: string;
  disabled?: boolean;
}

export function SakugaToggle({ checked, onChange, label, name, value, disabled, className, style }: SakugaToggleProps) {
  const node = useRef<SakugaToggleElement>(null);
  useSakugaProperty(node, "sakuga-toggle", "checked", Boolean(checked));
  useSakugaProperty(node, "sakuga-toggle", "disabled", Boolean(disabled));
  useNativeEvent(node, "change", () => {
    if (node.current) onChange(node.current.checked);
  });
  return (
    <sakuga-toggle
      ref={node}
      label={label}
      name={name}
      value={value}
      checked={checked ? "" : undefined}
      disabled={disabled ? "" : undefined}
      className={className}
      style={style}
    />
  );
}

/* ---------------------------------------------------------------- checkbox */

export interface SakugaCheckboxProps extends CommonProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  name?: string;
  value?: string;
  disabled?: boolean;
}

export function SakugaCheckbox({
  checked,
  onChange,
  children,
  name,
  value,
  disabled,
  className,
  style,
}: SakugaCheckboxProps) {
  const node = useRef<SakugaCheckboxElement>(null);
  useSakugaProperty(node, "sakuga-checkbox", "checked", Boolean(checked));
  useSakugaProperty(node, "sakuga-checkbox", "disabled", Boolean(disabled));
  useNativeEvent(node, "change", () => {
    if (node.current) onChange(node.current.checked);
  });
  return (
    <sakuga-checkbox
      ref={node}
      name={name}
      value={value}
      checked={checked ? "" : undefined}
      disabled={disabled ? "" : undefined}
      className={className}
      style={style}
    >
      {children}
    </sakuga-checkbox>
  );
}

/* ------------------------------------------------------------------- input */

export interface SakugaInputProps extends CommonProps {
  value: string;
  onValueChange: (value: string) => void;
  onCommit?: (value: string) => void;
  onEnter?: () => void;
  label: string;
  placeholder?: string;
  name?: string;
  type?: "text" | "email" | "search" | "url" | "tel" | "password";
  autoComplete?: string;
  disabled?: boolean;
}

export function SakugaInput({
  value,
  onValueChange,
  onCommit,
  onEnter,
  label,
  placeholder,
  name,
  type = "text",
  autoComplete,
  disabled,
  className,
  style,
}: SakugaInputProps) {
  const node = useRef<SakugaInputElement>(null);
  useSakugaProperty(node, "sakuga-input", "value", value);
  useSakugaProperty(node, "sakuga-input", "disabled", Boolean(disabled));
  useNativeEvent(node, "input", () => {
    if (node.current) onValueChange(node.current.value);
  });
  useNativeEvent(node, "change", () => {
    if (node.current) onCommit?.(node.current.value);
  });
  useNativeEvent(node, "keydown", (event) => {
    const keyboard = event as KeyboardEvent;
    if (keyboard.key === "Enter") {
      keyboard.preventDefault();
      onEnter?.();
    }
  });
  return (
    <sakuga-input
      ref={node}
      label={label}
      placeholder={placeholder}
      name={name}
      type={type}
      autocomplete={autoComplete}
      disabled={disabled ? "" : undefined}
      className={cn("sk-input", className)}
      style={style}
    />
  );
}

/* ------------------------------------------------------------------ slider */

export interface SakugaSliderProps extends CommonProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  unit?: string;
  name?: string;
  disabled?: boolean;
  onInput?: (value: number) => void;
  onChange?: (value: number) => void;
}

export function SakugaSlider({
  value,
  min = 0,
  max = 10,
  step = 0.1,
  label,
  unit = "",
  name,
  disabled,
  onInput,
  onChange,
  className,
  style,
}: SakugaSliderProps) {
  const node = useRef<SakugaSliderElement>(null);
  useSakugaProperty(node, "sakuga-slider", "value", String(value));
  useSakugaProperty(node, "sakuga-slider", "disabled", Boolean(disabled));
  useNativeEvent(node, "input", () => {
    if (node.current) onInput?.(Number(node.current.value));
  });
  useNativeEvent(node, "change", () => {
    if (node.current) onChange?.(Number(node.current.value));
  });
  return (
    <sakuga-slider
      ref={node}
      value={String(value)}
      min={String(min)}
      max={String(max)}
      step={String(step)}
      label={label}
      unit={unit}
      name={name}
      disabled={disabled ? "" : undefined}
      className={className}
      style={style}
    />
  );
}

/* ------------------------------------------------------------------- radio */

export interface SakugaRadioOption {
  value: string;
  label: string;
}

export interface SakugaRadioProps extends CommonProps {
  options: SakugaRadioOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  name?: string;
  disabled?: boolean;
}

export function SakugaRadio({ options, value, onChange, label, name, disabled, className, style }: SakugaRadioProps) {
  const node = useRef<SakugaRadioElement>(null);
  useSakugaProperty(node, "sakuga-radio", "value", value);
  useSakugaProperty(node, "sakuga-radio", "disabled", Boolean(disabled));
  useNativeEvent(node, "change", () => {
    if (node.current) onChange(node.current.value);
  });
  return (
    <sakuga-radio
      ref={node}
      label={label}
      name={name}
      value={value}
      disabled={disabled ? "" : undefined}
      className={className}
      style={style}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </sakuga-radio>
  );
}

/* -------------------------------------------------------------------- tabs */

export interface SakugaTabItem {
  value: string;
  label: string;
}

export interface SakugaTabsProps extends CommonProps {
  items: SakugaTabItem[];
  selected: number;
  onSelect: (index: number, value: string) => void;
  label: string;
}

export function SakugaTabs({ items, selected, onSelect, label, className, style }: SakugaTabsProps) {
  const node = useRef<SakugaTabsElement>(null);
  useSakugaProperty(node, "sakuga-tabs", "selected", selected);
  useNativeEvent(node, "change", (event) => {
    const detail = (event as CustomEvent<{ index: number; value: string }>).detail;
    const index = detail?.index ?? node.current?.selected ?? 0;
    const value = detail?.value ?? items[index]?.value ?? items[0]?.value ?? "";
    onSelect(index, value);
  });
  return (
    <sakuga-tabs ref={node} label={label} selected={selected} className={cn("sk-tabs", className)} style={style}>
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label}
        </option>
      ))}
    </sakuga-tabs>
  );
}

/* ------------------------------------------------------------------ rating */

export interface SakugaRatingProps extends CommonProps {
  value: number;
  onRate: (value: number) => void;
  label: string;
  name?: string;
  disabled?: boolean;
}

export function SakugaRating({ value, onRate, label, name, disabled, className, style }: SakugaRatingProps) {
  const node = useRef<SakugaRatingElement>(null);
  useSakugaProperty(node, "sakuga-rating", "value", value);
  useSakugaProperty(node, "sakuga-rating", "disabled", Boolean(disabled));
  useNativeEvent(node, "change", () => {
    if (node.current) onRate(Number(node.current.value));
  });
  return (
    <sakuga-rating
      ref={node}
      value={value}
      label={label}
      name={name}
      disabled={disabled ? "" : undefined}
      className={className}
      style={style}
    />
  );
}

/* ---------------------------------------------------------------- progress */

export interface SakugaProgressProps extends CommonProps {
  value: number;
  label: string;
  doneLabel?: string;
  onDone?: () => void;
}

export function SakugaProgress({ value, label, doneLabel, onDone, className, style }: SakugaProgressProps) {
  const node = useRef<SakugaProgressElement>(null);
  useEffect(() => {
    let live = true;
    const apply = () => {
      if (!live || !node.current) return;
      node.current.set(Math.max(0, Math.min(1, value)));
    };
    if (typeof customElements !== "undefined" && customElements.get("sakuga-progress")) apply();
    else if (typeof customElements !== "undefined") {
      void customElements.whenDefined("sakuga-progress").then(apply).catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [value]);
  useNativeEvent(node, "sakuga:done", () => onDone?.());
  return (
    <sakuga-progress ref={node} label={label} done-label={doneLabel} className={className} style={style} />
  );
}

/* ----------------------------------------------------------------- tooltip */

export interface SakugaTooltipProps extends CommonProps {
  text: string;
  label?: string;
  children?: ReactNode;
}

export function SakugaTooltip({ text, label, children, className, style }: SakugaTooltipProps) {
  return (
    <sakuga-tooltip text={text} label={label} className={className} style={style}>
      {children}
    </sakuga-tooltip>
  );
}
