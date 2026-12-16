// Cartões da Demo e Retro. O conteúdo editável pertence ao mapa e o voto é pessoal.
const sprintCards = (() => {
  const card = document.querySelector("#sprint-card");
  const format = document.querySelector("#interaction-model");
  const fields = document.querySelector("#sprint-fields");
  const templates = {
    delivery: { title: "Título da entrega", ticket: "Atividade" },
    lesson: {
      title: "Título da história",
      insight: "Aprendizado",
      question: "Pergunta ao time",
    },
    vote: {
      title: "Primeira missão",
      secondTitle: "Segunda missão",
      secondText: "Descrição da segunda missão",
    },
  };
  const examples = {};
  let voterKey = null;
  const choices = card.querySelectorAll(".vote");
  const scene = card.querySelector(".scene");
  const ask = card.querySelector("#ask");
  const demo = card.querySelector("#demo");

  function valid(message) {
    if (message.model == null) return true;
    return (
      typeof message.model === "string" &&
      Object.hasOwn(templates, message.model) &&
      Object.keys(templates[message.model]).every(
        (key) => typeof message[key] === "string",
      )
    );
  }

  // As portas ficam no último tile da fachada, logo após a área de colisão.
  function installDoors(map) {
    if (map.sprintDoors) return;
    const houses = map.buildings.filter((b) =>
      ["casa-horta", "casa-praca", "casa-pomar"].includes(b.id),
    );
    if (!houses.length) return;
    const models = {
      "casa-horta": "delivery",
      "casa-praca": "lesson",
      "casa-pomar": "vote",
    };
    map.interactions ??= {};
    for (const house of houses) {
      const key = [house.x / TILE_SIZE + 2, house.y / TILE_SIZE + 6].join(",");
      map.interactions[key] ??= { ...examples[models[house.id]] };
    }
    map.sprintDoors = true;
  }

  for (const message of Object.values(
    createVillageTemplate().data.maps.outdoor.interactions,
  )) {
    if (message.model) examples[message.model] = message;
  }

  function edit(message) {
    format.value = message?.model || "";
    const model = format.value;
    fields.replaceChildren();
    document.querySelector("#interaction-text-label").textContent =
      model === "vote" ? "Descrição da primeira missão" : "Mensagem";
    document.querySelector("#interaction-panel-label").hidden = Boolean(model);
    document.querySelector("#interaction-panels").hidden = Boolean(model);
    if (!model) return;

    for (const [key, label] of Object.entries(templates[model])) {
      const control = document.createElement("label");
      control.textContent = label;
      const field = document.createElement("input");
      field.value = message[key];
      field.name = key;
      field.maxLength =
        key === "ticket" ? 22 : key.toLowerCase().includes("title") ? 48 : 170;
      control.append(field);
      fields.append(control);
    }
  }

  function read(text, panel) {
    if (!format.value) return { text, panel };
    const message = {
      text,
      model: format.value,
      panel: examples[format.value].panel,
    };
    for (const field of fields.querySelectorAll("input"))
      message[field.name] = field.value;
    return message;
  }

  format.addEventListener("change", () => {
    const example = examples[format.value];
    edit(example);
    if (example && !interactionText.value.trim())
      interactionText.value = example.text;
    saveTileMessage();
  });
  fields.addEventListener("input", () => saveTileMessage());

  function showQuestion(active) {
    card.querySelector("#story").hidden = active;
    card.querySelector("#question").hidden = !active;
    ask.querySelector("span").textContent = active
      ? "Voltar à história"
      : "Perguntar ao time";
    ask.setAttribute("aria-expanded", String(active));
  }

  ask.addEventListener("click", () =>
    showQuestion(card.querySelector("#question").hidden),
  );
  demo.addEventListener("click", () => {
    scene.classList.remove("play");
    void scene.offsetWidth;
    scene.classList.add("play");
    demo.querySelector("span").textContent = "Ver de novo";
  });

  function markVote(value) {
    choices.forEach((button, i) => {
      const selected = value === String(i);
      button.setAttribute("aria-pressed", String(selected));
      button.querySelector("span").textContent = selected
        ? "Escolhida"
        : "Meu voto";
    });
  }

  choices.forEach((button, i) =>
    button.addEventListener("click", () => {
      const choice =
        button.getAttribute("aria-pressed") === "true" ? null : String(i);
      markVote(choice);
      if (!voterKey) return;
      try {
        if (choice === null) localStorage.removeItem(voterKey);
        else localStorage.setItem(voterKey, choice);
      } catch {
        /* Sem armazenamento, a escolha continua visível no painel. */
      }
    }),
  );

  function resize() {
    if (card.hidden) return;
    const narrow = innerWidth < 740 && innerHeight > innerWidth;
    const board = !card.querySelector("#vote").hidden;
    const width = narrow ? 540 : board ? 1014 : 960;
    const height = narrow ? 900 : board ? 594 : 540;
    const scale = Math.min(
      1,
      (innerWidth - 48) / width,
      (innerHeight - 90) / height,
    );
    card.classList.toggle("narrow", narrow);
    card.style.width = width + "px";
    card.style.height = height + "px";
    card.style.transform = "scale(" + scale + ")";
    interactionDialog.style.setProperty("--card-width", width * scale + "px");
    interactionDialog.style.setProperty("--card-height", height * scale + "px");
  }
  window.addEventListener("resize", resize);

  function show(message, preview) {
    card.hidden = !message.model;
    interactionDialog.classList.toggle("sprint", !card.hidden);
    if (card.hidden) {
      interactionDialog.setAttribute("aria-label", "Mensagem");
      interactionDialog.setAttribute("aria-describedby", "interaction-message");
      return;
    }
    for (const section of card.children) {
      section.hidden = section.id !== message.model;
      if (section.hidden) continue;
      interactionDialog.removeAttribute("aria-describedby");
      interactionDialog.setAttribute(
        "aria-label",
        section.querySelector(".plate").textContent.trim(),
      );
      for (const part of section.querySelectorAll("[data-field]"))
        part.textContent = message[part.dataset.field];
    }
    scene.classList.remove("play");
    demo.querySelector("span").textContent = "Ver travessia";
    showQuestion(false);
    if (message.model === "vote") {
      const key = Object.keys(sceneMap().interactions || {}).find(
        (key) => sceneMap().interactions[key] === message,
      );
      voterKey =
        preview || !key
          ? null
          : JSON.stringify([
              "sprint-vote",
              activeMapId,
              currentScene,
              key,
              message.title,
              message.secondTitle,
            ]);
      markVote(null);
      try {
        if (voterKey) markVote(localStorage.getItem(voterKey));
      } catch {
        /* Voto temporário. */
      }
    }
    resize();
    card
      .querySelectorAll(".copy, .dialogue, .note")
      .forEach((el) => (el.scrollTop = 0));
  }
  return { installDoors, valid, edit, read, show };
})();
