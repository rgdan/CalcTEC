import { courses, guides, topics, type Course } from "../data/content";
import { families } from "../data/calculators";
import type { CalculatorFamily } from "./Calculator";
import { Instrument } from "./Instrument";
import { Arrow, GuideLinks } from "./GuideUI";

type Model = { family: CalculatorFamily; label: string };

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function CourseBrowser({
  model,
  course,
  query,
  onQueryChange,
  onChangeCalculator,
}: {
  model?: Model;
  course?: Course;
  query: string;
  onQueryChange: (query: string) => void;
  onChangeCalculator: () => void;
}) {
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
  const family = model && families.find((item) => item.id === model.family);

  return (
    <div className="course-browser">
      {model && (
        <aside className="instrument-dock" aria-label="Tu calculadora">
          <div className="dock-label">Tu calculadora</div>
          <div className="dock-instrument">
            <Instrument family={model.family} modelLabel={model.label} />
          </div>
          <h2>{family?.name}</h2>
          <p>{family?.generation.replace("Casio ", "")}</p>
          <button className="dock-change" onClick={onChangeCalculator}>
            Cambiar calculadora <Arrow />
          </button>
        </aside>
      )}
      <div className="course-content">
        <div className="search-field">
          <label htmlFor="search">
            Buscar {course ? "en este curso" : "cursos, temas u operaciones"}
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
              <path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input
              id="search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Matrices, integral, SOLVE…"
            />
          </div>
        </div>
        {!course && (
          <section className="course-section">
            <div className="index-heading">
              <h2>{query ? "Cursos encontrados" : "Cursos de matemática"}</h2>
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
            <button onClick={() => onQueryChange("")}>Limpiar búsqueda</button>
          </div>
        )}
        {course && (
          <p className="catalogue-link">
            <a href={course.source} target="_blank" rel="noreferrer">
              Consultar el curso en el catálogo oficial del TEC
            </a>
            <br />
            Guías de apoyo por afinidad temática. Consultá el programa vigente
            para confirmar el alcance de tu curso.
          </p>
        )}
      </div>
    </div>
  );
}
