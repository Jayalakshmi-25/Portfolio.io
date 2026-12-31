// Phone menu
const menuButton = document.getElementById("menu-button");
const nav = document.getElementById("main-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Glass stack on the home page, listed from the top plate down
const layers = [
  {
    "note": "Simple interfaces and retrieval-based assistants that put answers in people's hands.",
    "tools": "Streamlit / FastAPI basics / RAG / Prompt design"
  },
  {
    "note": "Regression, classification and clustering, compared fairly and checked for leakage.",
    "tools": "scikit-learn / Feature engineering / Cross-validation"
  },
  {
    "note": "Exploration, dashboards and reports with clear definitions behind each metric.",
    "tools": "pandas / NumPy / Power BI / Excel / Matplotlib"
  },
  {
    "note": "Structured data collected, cleaned and validated before anyone relies on it.",
    "tools": "Python / PostgreSQL / MySQL / SQL window functions"
  }
];

const scene = document.querySelector(".stack-scene");
if (scene) {
  const plates = [...scene.querySelectorAll(".stack-plate")];
  const group = document.querySelector('[aria-label="Layers of the stack"]');
  const buttons = [...group.querySelectorAll("button")];
  const [note, tools] = group.nextElementSibling.querySelectorAll("p");
  const activeClass = buttons[0].className;
  const idleClass = buttons[1].className;

  const select = (active) => {
    plates.forEach((plate, i) => {
      plate.dataset.active = String(i === active);
      const lift = i < active ? 1.25 : 0;
      plate.style.setProperty(
        "--lift",
        `calc(var(--gap) * ${plates.length - 1 - i} + ${lift}rem)`,
      );
    });
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === active));
      button.className = i === active ? activeClass : idleClass;
    });
    note.textContent = layers[active].note;
    tools.textContent = layers[active].tools;
  };
  buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
  plates.forEach((plate, i) => plate.addEventListener("click", () => select(i)));

  const area = scene.parentElement.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  area.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || still.matches) return;
    const box = area.getBoundingClientRect();
    const turn = ((event.clientX - box.left) / box.width - 0.5) * 16;
    scene.style.setProperty("--turn", `${turn}deg`);
  });
  area.addEventListener("pointerleave", () => scene.style.setProperty("--turn", "0deg"));
}
