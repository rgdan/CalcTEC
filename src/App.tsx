import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Calculator } from "./components/Calculator";
import { families, models, getKeyLabel } from "./data/calculators";
import { courses, guides, topics, type Guide } from "./data/content";
import { gsap } from "gsap";

const MathContent = lazy(() => import("./components/MathContent"));
const Calculator3D = lazy(() =>
  import("./components/Calculator3D").catch(() => ({ default: Calculator })),
);

function Instrument(props: React.ComponentProps<typeof Calculator>) {
  return (
    <Suspense fallback={<Calculator {...props} />}>
      <Calculator3D {...props} />
    </Suspense>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      className="arrow"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h15m-6-6 6 6-6 6"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function MathBlock({ expression }: { expression: string }) {
  return (
    <Suspense fallback={<p>Cargando notación matemática…</p>}>
      <MathContent expression={expression} />
    </Suspense>
  );
}

function GuideLinks({ items }: { items: Guide[] }) {
  return (
    <ul className="guide-links" role="list">
      {items.map((guide) => (
        <li key={guide.id}>
          <a href={`#/guia/${guide.id}`}>
            <span>{guide.title}</span>
            <span className="muted">{topics[guide.topic]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [route, setRoute] = useState(location.hash || "#/cursos");
  const [modelId, setModelId] = useState(() => readPreference("calctec-model"));
  const [changing, setChanging] = useState(false);
  const [query, setQuery] = useState("");
  const [step, setStep] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const [theme, setTheme] = useState(
    () => readPreference("calctec-theme") || "system",
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const previousPage = useRef("");
  const main = useRef<HTMLElement>(null);
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const model = models.find((item) => item.id === modelId);
  const family = families.find((item) => item.id === model?.family);
  const selecting = !model || changing;
  const [, page = "cursos", id] = route.split("/");
  const course =
    page === "curso" ? courses.find((item) => item.id === id) : undefined;
  const guide =
    page === "guia" ? guides.find((item) => item.id === id) : undefined;
  const procedure =
    guide && model
      ? (guide.modelOverrides?.[model.id] ?? guide.procedures[model.family])
      : undefined;
  const activeStep = procedure?.steps[step];
  const title = selecting
    ? "¿Cuál es la tuya?"
    : (guide?.title ??
      course?.name ??
      (page === "cursos" ? "Ahora, tu curso." : "Esta página no existe."));
  const dark = theme === "dark" || (theme !== "light" && systemDark);

  function store(key: string, value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      setStorageError(true);
    }
  }

  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const navigate = () => {
      setRoute(location.hash || "#/cursos");
      setQuery("");
      setStep(0);
      setChanging(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    const update = () => setTheme(readPreference("calctec-theme") || "system");
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  useEffect(() => {
    const validTheme = theme === "dark" || theme === "light" ? theme : "system";
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute(
        "content",
        validTheme === "system" ? "light dark" : validTheme,
      );
  }, [theme]);

  useEffect(() => {
    document.title = `${title} | CalcTEC`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        guide?.description ??
          "Identificá tu Casio y encontrá las teclas para resolver ejercicios de matemática del TEC.",
      );
    const nextPage = `${title}:${route}`;
    if (previousPage.current && previousPage.current !== nextPage)
      heading.current?.focus();
    previousPage.current = nextPage;
    const context = gsap.context(() => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.fromTo(
          main.current,
          { opacity: 0.65, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
    }, main);
    return () => context.revert();
  }, [title, route]);

  function choose(selected: string) {
    store("calctec-model", selected);
    setModelId(selected);
    setChanging(false);
    setStep(0);
  }

  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = (text: string) =>
    words.every((word) => normalize(text).includes(word));
  const filteredCourses = courses.filter((item) =>
    matches(`${item.code} ${item.name}`),
  );
  const filteredGuides = guides.filter(
    (item) =>
      (!course || item.courses.includes(course.id)) &&
      matches(
        `${item.title} ${item.description} ${topics[item.topic]} ${item.keywords.join(" ")}`,
      ),
  );

  return (
    <>
      <a
        className="skip-link"
        href="#contenido"
        onClick={(event) => {
          event.preventDefault();
          heading.current?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <header className="site-header">
        <a
          className="wordmark"
          href="#/cursos"
          onClick={() => {
            setChanging(false);
            setQuery("");
          }}
        >
          Calc<span>TEC</span>
        </a>
        <span className="header-description">Matemática, tecla por tecla.</span>
        <div className="header-actions">
          {model && (
            <div className="selected-calculator">
              <span>
                {family?.name}{" "}
                <span className="model-name">/ {model.label}</span>
              </span>
              <button
                type="button"
                aria-label="Cambiar calculadora"
                onClick={() => setChanging(true)}
              >
                <span className="change-label-full">Cambiar calculadora</span>
                <span className="change-label-short" aria-hidden="true">
                  Cambiar
                </span>
              </button>
            </div>
          )}
          <button
            className="theme-toggle"
            type="button"
            aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
            onClick={() => {
              const target = dark ? "light" : "dark";
              const value =
                (target === "dark") === systemDark ? "system" : target;
              setTheme(value);
              store("calctec-theme", value === "system" ? null : value);
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="8"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
              <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </header>

      <main
        ref={main}
        className={
          selecting
            ? "page page--selection"
            : guide
              ? "page page--guide"
              : "page page--courses"
        }
      >
        {!selecting && (
          <nav className="breadcrumbs" aria-label="Ruta actual">
            <a href="#/cursos">Cursos</a>
            {course && (
              <>
                <span aria-hidden="true">/</span>
                <span>{course.code}</span>
              </>
            )}
            {guide && (
              <>
                <span aria-hidden="true">/</span>
                <span>{topics[guide.topic]}</span>
              </>
            )}
          </nav>
        )}

        <div className={`page-heading ${selecting ? "selection-heading" : ""}`}>
          <h1 id="contenido" ref={heading} tabIndex={-1}>
            {selecting ? (
              <>
                ¿Cuál es
                <br />
                <span>la tuya?</span>
              </>
            ) : (
              title
            )}
          </h1>
          {selecting ? (
            <p>
              Elegí tu calculadora para ver
              <br />
              las guías de tu modelo.
            </p>
          ) : guide ? (
            <p>{guide.description}</p>
          ) : course ? (
            <p>{course.code} · Elegí un tema para consultar sus guías.</p>
          ) : page === "cursos" ? (
            <p>
              Elegí la materia o buscá directamente
              <br />
              lo que necesitás calcular.
            </p>
          ) : (
            <p>
              El enlace puede estar incompleto o la guía ya no está disponible.
            </p>
          )}
        </div>

        {selecting ? (
          <>
            {page === "guia" && guide && (
              <p className="return-note">
                Después de elegir, volvés a «{guide.title}».
              </p>
            )}
            {changing && (
              <button
                className="text-button"
                onClick={() => setChanging(false)}
              >
                Conservar mi calculadora
              </button>
            )}
            <div className="calculator-options">
              {families.map((item) => (
                <CalculatorOption key={item.id} family={item} choose={choose} />
              ))}
            </div>
            <p className="selection-help">
              El modelo está escrito arriba de la pantalla. Elegí el tuyo antes
              de continuar.
            </p>
          </>
        ) : guide && procedure && model ? (
          <>
            <div className="guide-meta">
              {model.label} · {family?.generation}
            </div>
            <div className="guide-layout">
              <article>
                <section className="example">
                  <h2>Ejemplo</h2>
                  <MathBlock expression={guide.expression} />
                </section>
                {!procedure.supported && (
                  <div className="notice">
                    <h2>Sin función directa</h2>
                    <p>{procedure.note}</p>
                  </div>
                )}
                {procedure.supported && procedure.note && (
                  <p className="notice">{procedure.note}</p>
                )}
                {procedure.steps.length > 0 && (
                  <section className="instructions">
                    <h2>
                      {procedure.supported
                        ? "Paso a paso"
                        : "Método alternativo"}
                    </h2>
                    <p className="muted">
                      Elegí un paso para ubicar sus teclas en la ilustración.
                    </p>
                    <figure className="mobile-calculator">
                      <Instrument
                        family={model.family}
                        highlighted={activeStep?.keys}
                        screen={activeStep?.screen}
                        solar={model.solar}
                        modelLabel={model.label}
                      />
                      <figcaption>
                        Paso {step + 1} de {procedure.steps.length}. Teclas
                        resaltadas; sin emulación.
                      </figcaption>
                    </figure>
                    <ol className="steps" role="list">
                      {procedure.steps.map((item, index) => (
                        <li
                          key={`${model.id}-${index}`}
                          className={step === index ? "active-step" : ""}
                        >
                          <button
                            className="step-selector"
                            aria-pressed={step === index}
                            onClick={() => setStep(index)}
                            aria-label={`Ver paso ${index + 1} en la calculadora`}
                          >
                            {index + 1}
                          </button>
                          <div>
                            <p>{item.text}</p>
                            {!!item.keys?.length && (
                              <div className="key-sequence">
                                <span className="sr-only">
                                  Teclas de este paso:{" "}
                                </span>
                                {item.keys.map((key, keyIndex) => (
                                  <span key={`${key}-${keyIndex}`}>
                                    {keyIndex > 0 && (
                                      <span
                                        className="sequence-next"
                                        aria-hidden="true"
                                      >
                                        ·
                                      </span>
                                    )}
                                    <kbd>{getKeyLabel(key, model.id)}</kbd>
                                  </span>
                                ))}
                              </div>
                            )}
                            {item.screen && (
                              <p className="screen-note">
                                <span>Pantalla:</span> {item.screen}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="step-navigation">
                      <button
                        disabled={step === 0}
                        onClick={() => setStep(step - 1)}
                      >
                        Paso anterior
                      </button>
                      <span aria-live="polite">
                        {step + 1} / {procedure.steps.length}
                      </span>
                      <button
                        disabled={step === procedure.steps.length - 1}
                        onClick={() => setStep(step + 1)}
                      >
                        Paso siguiente
                      </button>
                    </div>
                  </section>
                )}
                <section className="result">
                  <h2>Resultado esperado</h2>
                  <MathBlock expression={guide.result} />
                </section>
                {!!guide.limitations?.length && (
                  <section className="considerations">
                    <h2>Tené en cuenta</h2>
                    <ul>
                      {guide.limitations.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="references">
                  <h2>Referencias oficiales</h2>
                  <ul>
                    {guide.references.map((ref) => (
                      <li key={ref.url}>
                        <a href={ref.url} target="_blank" rel="noreferrer">
                          {ref.title}
                          <span className="sr-only"> (abre otra pestaña)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="muted">
                    Procedimientos contrastados con documentación. No se han
                    probado en una calculadora física.
                  </p>
                </section>
              </article>
              <aside
                className="calculator-aside"
                aria-label="Teclas del paso seleccionado"
              >
                <figure>
                  <Instrument
                    family={model.family}
                    highlighted={activeStep?.keys}
                    screen={activeStep?.screen}
                    solar={model.solar}
                    modelLabel={model.label}
                  />
                  <figcaption>
                    {activeStep
                      ? `Paso ${step + 1}: teclas resaltadas`
                      : model.label}
                    . Ilustración de referencia, sin emulación.
                  </figcaption>
                </figure>
              </aside>
            </div>
            <section className="related">
              <h2>Guías relacionadas</h2>
              <GuideLinks
                items={guides
                  .filter(
                    (item) =>
                      item.id !== guide.id &&
                      (guide.related?.includes(item.id) ||
                        item.topic === guide.topic ||
                        item.courses.some((course) =>
                          guide.courses.includes(course),
                        )),
                  )
                  .sort(
                    (a, b) =>
                      Number(guide.related?.includes(b.id) ?? false) -
                      Number(guide.related?.includes(a.id) ?? false),
                  )
                  .slice(0, 4)}
              />
            </section>
          </>
        ) : page === "cursos" || course ? (
          <div className="course-browser">
            {model && (
              <aside className="instrument-dock" aria-label="Tu calculadora">
                <div className="dock-label">Tu calculadora</div>
                <div className="dock-instrument">
                  <Instrument
                    family={model.family}
                    modelLabel={model.label}
                    solar={model.solar}
                  />
                </div>
                <h2>{family?.name}</h2>
                <p>{model.label}</p>
                <button
                  className="dock-change"
                  onClick={() => setChanging(true)}
                >
                  Cambiar modelo <Arrow />
                </button>
              </aside>
            )}
            <div className="course-content">
              <div className="search-field">
                <label htmlFor="search">
                  Buscar{" "}
                  {course ? "en este curso" : "cursos, temas u operaciones"}
                </label>
                <div className="search-input">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                  >
                    <circle
                      cx="10.5"
                      cy="10.5"
                      r="6.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="m16 16 5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <input
                    id="search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Matrices, integral, SOLVE…"
                  />
                </div>
              </div>
              {!course && (
                <section className="course-section">
                  <div className="index-heading">
                    <h2>
                      {query ? "Cursos encontrados" : "Cursos de matemática"}
                    </h2>
                    <span>{filteredCourses.length} cursos</span>
                  </div>
                  <ul className="course-list" role="list">
                    {filteredCourses.map((item) => {
                      const count = guides.filter((guide) =>
                        guide.courses.includes(item.id),
                      ).length;
                      return (
                        <li key={item.id}>
                          <a href={`#/curso/${item.id}`}>
                            <span className="course-code">{item.code}</span>
                            <span className="course-name">{item.name}</span>
                            <span className="course-trailing">
                              <span className="course-count">
                                {count} {count === 1 ? "guía" : "guías"}
                              </span>
                              <Arrow />
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
              {course &&
                !query &&
                Object.entries(topics).map(([topicId, topicTitle]) => {
                  const items = filteredGuides.filter(
                    (item) => item.topic === topicId,
                  );
                  return items.length ? (
                    <section className="topic-section" key={topicId}>
                      <h2>{topicTitle}</h2>
                      <GuideLinks items={items} />
                    </section>
                  ) : null;
                })}
              {query && (
                <section className="search-results">
                  <h2>Guías encontradas ({filteredGuides.length})</h2>
                  <GuideLinks items={filteredGuides} />
                </section>
              )}
              {((query &&
                !filteredGuides.length &&
                (!filteredCourses.length || course)) ||
                (course && !filteredGuides.length)) && (
                <div className="empty-state">
                  <p>No encontramos resultados para «{query}».</p>
                  <button onClick={() => setQuery("")}>Limpiar búsqueda</button>
                </div>
              )}
              {course && (
                <p className="catalogue-link">
                  <a href={course.source} target="_blank" rel="noreferrer">
                    Consultar el curso en el catálogo oficial del TEC
                  </a>
                  <br />
                  Guías de apoyo por afinidad temática. Consultá el programa
                  vigente para confirmar el alcance de tu curso.
                </p>
              )}
            </div>
          </div>
        ) : (
          <p>
            <a className="primary" href="#/cursos">
              Volver a los cursos <Arrow />
            </a>
          </p>
        )}
        {storageError && (
          <p className="notice" role="status">
            El navegador no permite guardar preferencias. Podés seguir usando
            las guías durante esta visita.
          </p>
        )}
      </main>

      <footer className="site-footer">
        <p>
          CalcTEC es un recurso independiente. Confirmá con tu docente qué
          calculadoras y funciones se permiten en cada evaluación.
        </p>
        <a
          href="https://github.com/rgdan/CalcTEC"
          target="_blank"
          rel="noreferrer"
        >
          El proyecto <Arrow diagonal />
        </a>
      </footer>
    </>
  );
}

function CalculatorOption({
  family,
  choose,
}: {
  family: (typeof families)[number];
  choose: (id: string) => void;
}) {
  const options = models.filter((item) => item.family === family.id);
  const [selected, setSelected] = useState(options[0].id);
  const model = options.find((item) => item.id === selected)!;
  return (
    <section className={`calculator-option ${family.id}`}>
      <div className="option-illustration">
        <Instrument
          family={family.id}
          solar={model.solar}
          modelLabel={model.label}
        />
      </div>
      <div className="option-details">
        <div className="option-title">
          <h2>{family.name}</h2>
          <p className="generation">
            {family.generation.replace("Casio ", "")}
          </p>
        </div>
        <div className="model-field">
          <label htmlFor={`model-${family.id}`}>Modelo</label>
          <select
            id={`model-${family.id}`}
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <button
          className="primary"
          aria-label={`Esta es la mía: ${family.name}`}
          onClick={() => choose(selected)}
        >
          <span>Esta es la mía</span>
          <Arrow />
        </button>
      </div>
    </section>
  );
}
