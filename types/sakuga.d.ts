import type { HTMLAttributes, Ref } from "react";
import type {
  SakugaButtonElement,
  SakugaCheckboxElement,
  SakugaInputElement,
  SakugaProgressElement,
  SakugaRadioElement,
  SakugaRatingElement,
  SakugaSliderElement,
  SakugaTabsElement,
  SakugaToastElement,
  SakugaToggleElement,
  SakugaTooltipElement,
} from "@/components/sakuga/types";

type ElementProps<T extends HTMLElement> = Omit<HTMLAttributes<T>, "onChange" | "onInput"> & {
  ref?: Ref<T>;
};

type BooleanAttribute = boolean | "";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-button": ElementProps<SakugaButtonElement> & {
        variant?: "primary" | "secondary";
        type?: "button" | "submit";
        disabled?: BooleanAttribute;
      };
      "sakuga-toggle": ElementProps<SakugaToggleElement> & {
        label?: string;
        name?: string;
        value?: string;
        checked?: BooleanAttribute;
        disabled?: BooleanAttribute;
      };
      "sakuga-checkbox": ElementProps<SakugaCheckboxElement> & {
        name?: string;
        value?: string;
        checked?: BooleanAttribute;
        disabled?: BooleanAttribute;
      };
      "sakuga-slider": ElementProps<SakugaSliderElement> & {
        label?: string;
        name?: string;
        value?: string | number;
        min?: string | number;
        max?: string | number;
        step?: string | number;
        unit?: string;
        disabled?: BooleanAttribute;
      };
      "sakuga-radio": ElementProps<SakugaRadioElement> & {
        label?: string;
        name?: string;
        value?: string;
        disabled?: BooleanAttribute;
      };
      "sakuga-input": ElementProps<SakugaInputElement> & {
        label?: string;
        name?: string;
        value?: string;
        placeholder?: string;
        type?: "text" | "email" | "search" | "url" | "tel" | "password";
        autocomplete?: string;
        disabled?: BooleanAttribute;
      };
      "sakuga-tabs": ElementProps<SakugaTabsElement> & {
        label?: string;
        selected?: number;
      };
      "sakuga-rating": ElementProps<SakugaRatingElement> & {
        label?: string;
        name?: string;
        value?: number;
        disabled?: BooleanAttribute;
      };
      "sakuga-progress": ElementProps<SakugaProgressElement> & {
        label?: string;
        "done-label"?: string;
        value?: string | number;
        demo?: BooleanAttribute;
      };
      "sakuga-toast": ElementProps<SakugaToastElement> & {
        message?: string;
        duration?: string | number;
      };
      "sakuga-tooltip": ElementProps<SakugaTooltipElement> & {
        text?: string;
        label?: string;
      };
    }
  }
}
