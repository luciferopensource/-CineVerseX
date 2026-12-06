export interface SakugaButtonElement extends HTMLElement {
  disabled: boolean;
  done(hold?: number): void;
  impact(): void;
}

export type SakugaSecondaryButtonElement = SakugaButtonElement;

export interface SakugaToggleElement extends HTMLElement {
  checked: boolean;
  disabled: boolean;
  value: string;
}

export interface SakugaCheckboxElement extends HTMLElement {
  checked: boolean;
  disabled: boolean;
  value: string;
}

export interface SakugaSliderElement extends HTMLElement {
  value: string;
  valueAsNumber: number;
  disabled: boolean;
}

export interface SakugaRadioElement extends HTMLElement {
  value: string;
  disabled: boolean;
}

export interface SakugaInputElement extends HTMLElement {
  value: string;
  disabled: boolean;
}

export interface SakugaTabsElement extends HTMLElement {
  selected: number;
  value: string;
}

export interface SakugaRatingElement extends HTMLElement {
  value: number;
  disabled: boolean;
}

export interface SakugaProgressElement extends HTMLElement {
  value: number;
  done: boolean;
  set(value: number, instant?: boolean): void;
  reset(): void;
}

export interface SakugaToastElement extends HTMLElement {
  open: boolean;
  show(text: string): void;
  hide(): void;
}

export interface SakugaTooltipElement extends HTMLElement {
  open: boolean;
  show(on?: boolean): void;
  hide(): void;
}
