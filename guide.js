const picker = document.querySelector(".browser-picker");
const buttons = Array.from(picker.querySelectorAll("button"));
const code = document.querySelector("[data-browser-url]");
const copy = document.querySelector(".clipboard-action");
const status = document.querySelector("[data-clipboard-status]");

for (const button of buttons) {
  button.addEventListener("click", () => {
    code.parentElement.querySelector('input')?.remove();
    code.textContent = button.dataset.browser + "://extensions";
    copy.textContent = "Copy address";
    status.textContent = "";
    for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
  });
}
copy.addEventListener("click", async () => {
  const address = code.textContent;
  try {
    await navigator.clipboard.writeText(address);
    if (code.textContent !== address) return;
    copy.textContent = "Copied";
    status.textContent = "Address copied.";
  } catch {
    if (code.textContent !== address) return;
    code.parentElement.querySelector('input')?.remove();
    const field = document.createElement("input");
    field.value = address;
    field.readOnly = true;
    field.setAttribute("aria-label", "Browser extension settings address");
    code.after(field);
    field.focus();
    field.select();
    field.addEventListener("blur", () => field.remove(), { once: true });
  }
});
picker.hidden = false;
copy.hidden = false;
document.querySelector("[data-static-browser]").hidden = true;
