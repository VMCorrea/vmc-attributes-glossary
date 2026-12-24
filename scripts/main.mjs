import { listAttributes, normalize } from "./attributes.mjs";

const localize = key => game.i18n.localize("VMCAG." + key);
const canRead = actor => actor?.testUserPermission(game.user, "OBSERVER");

class Glossary extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: "vmc-attributes-glossary",
    window: { title: "VMCAG.title", icon: "fa-solid fa-book-open", resizable: true },
    position: { width: 580, height: 560 }
  };

  async _renderHTML() {
    const panel = document.createElement("section");
    panel.innerHTML = `
      <select></select>
      <input type="search" autocomplete="off">
      <output aria-live="polite"></output>
      <div class="attributes"></div>`;
    const select = panel.querySelector("select");
    const input = panel.querySelector("input");
    const status = panel.querySelector("output");
    const results = panel.querySelector(".attributes");
    select.setAttribute("aria-label", localize("actor"));
    input.placeholder = localize("search");
    input.setAttribute("aria-label", input.placeholder);
    const actors = game.actors.filter(canRead).sort((a, b) => a.name.localeCompare(b.name));
    for (const actor of actors) select.add(new Option(actor.name + " (" + actor.type + ")", actor.id));
    select.value = globalThis.canvas?.tokens?.controlled[0]?.actor?.id ?? "";
    if (select.selectedIndex < 0 && actors.length) select.selectedIndex = 0;
    select.disabled = input.disabled = !actors.length;

    let entries = [];
    function filter() {
      const query = normalize(input.value);
      const matches = entries.filter(entry => entry.search.includes(query));
      status.textContent = matches.length ? matches.length + " / " + entries.length : localize("empty");
      results.replaceChildren();
      results.scrollTop = 0;
      for (const { label, path } of matches) {
        const button = document.createElement("button");
        button.type = "button";
        button.title = localize("copy");
        button.innerHTML = '<span></span><code></code><i class="fa-regular fa-copy" inert></i>';
        button.querySelector("span").textContent = label;
        button.querySelector("code").textContent = path;
        button.onclick = async () => {
          await game.clipboard.copyPlainText(path);
          ui.notifications.info(localize("copied") + " — " + path);
        };
        results.append(button);
      }
    }

    function load() {
      entries = [];
      results.replaceChildren();
      const actor = game.actors.get(select.value);
      if (!canRead(actor)) {
        status.textContent = localize("none");
        return;
      }
      try {
        entries = listAttributes(actor.system?.toObject?.(false) ?? actor.system);
        filter();
      } catch (error) {
        console.error("VMC Attributes Glossary", error);
        status.textContent = localize("error");
      }
    }

    select.onchange = load;
    input.oninput = filter;
    load();
    return panel;
  }

  _replaceHTML(panel, content) {
    content.replaceChildren(panel);
  }
}

let glossary;
Hooks.on("renderActorDirectory", (_app, element) => {
  const footer = element.querySelector(".directory-footer");
  if (!footer || footer.querySelector(".vmc-glossary")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "vmc-glossary";
  button.innerHTML = '<i class="fa-solid fa-book-open" inert></i>';
  button.append(localize("title"));
  button.onclick = () => {
    glossary ??= new Glossary();
    glossary.render({ force: true, window: { bringToFront: true } });
  };
  footer.append(button);
});
