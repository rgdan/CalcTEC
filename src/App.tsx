import { useEffect, useRef, useState } from "react";
import { Arrow } from "./components/GuideUI";
import { GuidePage } from "./components/GuidePage";
import { CourseBrowser } from "./components/CourseBrowser";
import { CalculatorOption } from "./components/CalculatorOption";
import { families } from "./data/calculators";
import { courses, guides, topics } from "./data/content";
import { gsap } from "gsap";

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export default function App() {
  const [route, setRoute] = useState(location.hash || "#/cursos");
  const [familyId, setFamilyId] = useState<string | undefined>(() => {
    const saved =
      readPreference("calctec-family") ?? readPreference("calctec-model");
    return families.find(
      (item) =>
        item.id === saved ||
        item.models.some((label) => label.replaceAll(" ", "-") === saved),
    )?.id;
  });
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
  const family = families.find((item) => item.id === familyId);
  const model = family
    ? {
        id: family.representative.replaceAll(" ", "-"),
        label: family.representative,
        family: family.id,
      }
    : undefined;
  const selecting = !model || changing;
  const [, page = "cursos", id] = route.split("/");
  const course =
    page === "curso" ? courses.find((item) => item.id === id) : undefined;
  const guide =
    page === "guia" ? guides.find((item) => item.id === id) : undefined;
  const procedure = guide && model ? guide.procedures[model.family] : undefined;
  const title = selecting
    ? "Elegí tu calculadora"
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
    store("calctec-family", selected);
    setFamilyId(selected);
    setChanging(false);
    setStep(0);
  }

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
                <span className="model-name">
                  / {family?.generation.replace("Casio ", "")}
                </span>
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
                Elegí tu
                <br />
                <span>calculadora.</span>
              </>
            ) : (
              title
            )}
          </h1>
          {selecting ? (
            <p>
              Buscá la que se parece
              <br />a la que usás en clase.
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
              Las guías se organizan por familia. Algunos nombres de menú pueden
              variar entre versiones.
            </p>
          </>
        ) : guide && procedure && model ? (
          <GuidePage
            guide={guide}
            procedure={procedure}
            family={family!}
            model={model}
            step={step}
            setStep={setStep}
          />
        ) : page === "cursos" || course ? (
          <CourseBrowser
            model={model}
            course={course}
            query={query}
            onQueryChange={setQuery}
            onChangeCalculator={() => setChanging(true)}
          />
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
          CalcTEC no tiene asociación con el Tecnológico de Costa Rica (TEC).
          Confirmá con tu docente qué calculadoras y funciones se permiten en
          cada evaluación.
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
