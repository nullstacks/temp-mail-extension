const demo = document.querySelector("[data-demo]");
const picture = document.querySelector("[data-demo-image]");
const copy = document.querySelector("[data-copy]");
const announcement = document.querySelector("[data-copy-status]");
const modes = {
  address: {
    image: "screenshot-popup.png",
    alt: "TempMail popup showing a disposable address, Autofill button, and an empty inbox.",
    label: "Copy sample address",
    value: "violet-river42@catchmail.io"
  },
  inbox: {
    image: "screenshot-inbox.png",
    alt: "TempMail inbox with a sample email and a verification code of 382914 ready to copy.",
    label: "Copy sample code",
    value: "382914"
  },
  settings: {
    image: "screenshot-settings.png",
    alt: "TempMail settings showing Catchmail, temp.tf, and MyGmail, with MyGmail selected."
  }
};

let activeMode = "address";
const choices = Array.from(demo.querySelectorAll("[data-preview]"));
for (const choice of choices) {
  choice.addEventListener("click", () => {
    activeMode = choice.dataset.preview;
    const mode = modes[activeMode];
    picture.src = "art/" + mode.image;
    picture.alt = mode.alt;
    copy.hidden = !mode.value;
    copy.textContent = mode.label || "";
    announcement.textContent = "";
    for (const other of choices) {
      other.setAttribute("aria-pressed", String(other === choice));
    }
  });
}

copy.addEventListener("click", async () => {
  const selected = activeMode;
  const mode = modes[selected];
  try {
    await navigator.clipboard.writeText(mode.value);
    if (activeMode !== selected) return;
    copy.textContent = "Copied";
    announcement.textContent = selected === "address" ? "Sample address copied." : "Sample code copied.";
  } catch {
    if (activeMode !== selected) return;
    copy.textContent = "Select to copy";
    const field = document.createElement("input");
    field.className = "copy-fallback";
    field.type = "text";
    field.setAttribute("aria-label", mode.label);
    field.readOnly = true;
    field.value = mode.value;
    copy.after(field);
    copy.hidden = true;
    field.focus();
    field.select();
    field.addEventListener("blur", () => {
      field.remove();
      if (activeMode === selected) {
        copy.hidden = false;
        copy.textContent = mode.label;
      }
    }, { once: true });
  }
});
demo.hidden = false;

const pet = document.querySelector("[data-pet]");
const pixel = pet.getContext("2d");
const mascot = document.createElement("button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
mascot.type = "button";
mascot.setAttribute("aria-label", "Tap the mail mascot");
pet.before(mascot);
mascot.append(pet);
mascot.parentElement.hidden = false;

function drawPet(horizontal = 0, vertical = 0, happy = false) {
  pixel.clearRect(0, 0, 24, 24);
  const box = (x, y, width, height, color) => {
    pixel.fillStyle = color;
    pixel.fillRect(x, y, width, height);
  };
  box(3, 6, 18, 12, "#483265");
  box(5, 4, 14, 16, "#483265");
  box(4, 7, 16, 11, "#f3ad73");
  box(5, 6, 14, 10, "#ffdfa2");
  box(6, 7, 12, 2, "#fff5c7");
  for (let step = 0; step < 4; step += 1) {
    box(5 + step, 7 + step, 1, 1, "#d98665");
    box(18 - step, 7 + step, 1, 1, "#d98665");
  }
  box(4, 18, 16, 1, "#745097");
  box(7, 19, 2, 2, "#483265");
  box(15, 19, 2, 2, "#483265");
  for (const x of [7, 14]) {
    box(x, 10, 3, 4, "#fffaf0");
    box(x + 1 + horizontal, 11 + vertical, 1, 2, "#352641");
  }
  box(6, 15, 2, 1, "#e8979a");
  box(16, 15, 2, 1, "#e8979a");
  box(11, 15, 2, happy ? 2 : 1, "#b35c6f");
}

drawPet();
let pendingFrame;
let reaction;
window.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reduced.matches) return;
  cancelAnimationFrame(pendingFrame);
  pendingFrame = requestAnimationFrame(() => {
    const bounds = pet.getBoundingClientRect();
    const x = event.clientX - (bounds.left + bounds.width / 2);
    const y = event.clientY - (bounds.top + bounds.height / 2);
    drawPet(Math.abs(x) > 16 ? Math.sign(x) : 0, Math.abs(y) > 16 ? Math.sign(y) : 0);
  });
}, { passive: true });

mascot.addEventListener("click", () => {
  drawPet(0, 0, true);
  clearTimeout(reaction);
  reaction = setTimeout(drawPet, 560);
  if (reduced.matches) return;
  pet.getAnimations().forEach(animation => animation.cancel());
  pet.animate([
    { transform: "translateY(0)" },
    { transform: "translateY(-6px) rotate(-12deg)" },
    { transform: "translateY(-2px) rotate(9deg)" },
    { transform: "translateY(0)" }
  ], { duration: 430, easing: "ease-out" });
});
