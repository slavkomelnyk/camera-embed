import { Setting, type SettingDefinitionItem } from "obsidian";

/**
 * Renders the declarative setting definitions by hand, for Obsidian older than
 * 1.13.0. Only covers what this plugin's definitions use.
 */

type Predicate = boolean | (() => boolean) | undefined;

export interface LegacyControl {
  type: string;
  key: string;
  options?: Record<string, string>;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | "any";
  disabled?: Predicate;
}

export interface LegacyItem {
  type?: string;
  name?: string;
  desc?: string;
  heading?: string;
  items?: LegacyItem[];
  visible?: Predicate;
  control?: LegacyControl;
}

export interface LegacyStore {
  get(key: string): unknown;
  set(key: string, value: unknown): Promise<void>;
  /** Called after a change that can show, hide or lock other settings. */
  redraw(): void;
}

const resolve = (value: Predicate, fallback: boolean): boolean =>
  typeof value === "function" ? value() : (value ?? fallback);

export function renderLegacySettings(
  container: HTMLElement,
  definitions: SettingDefinitionItem[],
  store: LegacyStore,
): void {
  renderItems(container, definitions as unknown as LegacyItem[], store);
}

function renderItems(container: HTMLElement, items: LegacyItem[], store: LegacyStore): void {
  for (const item of items) {
    if (!resolve(item.visible, true)) continue;
    if (item.type === "group") {
      if (item.heading) new Setting(container).setName(item.heading).setHeading();
      renderItems(container, item.items ?? [], store);
      continue;
    }
    const setting = new Setting(container).setName(item.name ?? "");
    if (item.desc) setting.setDesc(item.desc);
    if (item.control) addControl(setting, item.control, store);
  }
}

function addControl(setting: Setting, control: LegacyControl, store: LegacyStore): void {
  const { key } = control;
  const value = store.get(key);
  const disabled = resolve(control.disabled, false);
  const saveAndRedraw = async (next: unknown) => {
    await store.set(key, next);
    store.redraw();
  };

  switch (control.type) {
    case "toggle":
      setting.addToggle((toggle) =>
        toggle.setValue(Boolean(value)).setDisabled(disabled).onChange(saveAndRedraw),
      );
      break;
    case "dropdown":
      setting.addDropdown((dropdown) =>
        dropdown
          .addOptions(control.options ?? {})
          .setValue(String(value))
          .setDisabled(disabled)
          .onChange(saveAndRedraw),
      );
      break;
    case "slider": {
      // These versions don't show the value next to the slider on their own.
      const valueEl = setting.controlEl.createSpan({ text: String(value) });
      setting.addSlider((slider) => {
        slider
          .setLimits(control.min ?? 0, control.max ?? 100, control.step ?? 1)
          .setValue(Number(value))
          .setDisabled(disabled)
          .onChange((next) => store.set(key, next));
        // Follow the thumb while dragging; onChange only fires on release.
        slider.sliderEl.addEventListener("input", () => valueEl.setText(slider.sliderEl.value));
      });
      break;
    }
    // Typed fields don't redraw, so the input keeps focus.
    case "text":
      setting.addText((text) =>
        text
          .setPlaceholder(control.placeholder ?? "")
          .setValue(String(value))
          .setDisabled(disabled)
          .onChange((next) => store.set(key, next)),
      );
      break;
    case "number":
      setting.addText((text) => {
        text.inputEl.type = "number";
        if (control.min !== undefined) text.inputEl.min = String(control.min);
        text
          .setValue(String(value))
          .setDisabled(disabled)
          .onChange(async (raw) => {
            const next = Number(raw);
            if (raw.trim() === "" || !Number.isFinite(next) || next < (control.min ?? -Infinity)) return;
            await store.set(key, next);
          });
      });
      break;
  }
}
