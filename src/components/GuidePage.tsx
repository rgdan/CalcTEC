import { Instrument } from "./Instrument";
import { GuideLinks, MathBlock } from "./GuideUI";
import { families, getKeyLabel } from "../data/calculators";
import {
  guides,
  type Guide,
  type Procedure,
  type FamilyId,
} from "../data/content";

type Props = {
  guide: Guide;
  procedure: Procedure;
  family: (typeof families)[number];
  model: { id: string; label: string; family: FamilyId };
  step: number;
  setStep: (step: number) => void;
};

export function GuidePage({
  guide,
  procedure,
  family,
  model,
  step,
  setStep,
}: Props) {
  const current = procedure.steps[step];
  return (
    <>
      <div className="guide-meta">
        {family.name} · {family.generation}
      </div>
      <section className="example">
        <h2>Ejemplo</h2>
        <MathBlock expression={guide.expression} />
      </section>
      {procedure.setup && (
        <section className="guide-setup">
          <h2>Antes de empezar</h2>
          <dl>
            <div>
              <dt>Modo / aplicación</dt>
              <dd>{procedure.setup.mode}</dd>
            </div>
            <div>
              <dt>Entrada y salida</dt>
              <dd>{procedure.setup.input}</dd>
            </div>
          </dl>
          {procedure.setup.note && <p>{procedure.setup.note}</p>}
        </section>
      )}
      {!procedure.supported && (
        <div className="notice">
          <h2>Sin función directa</h2>
          <p>{procedure.note}</p>
        </div>
      )}
      {procedure.supported && procedure.note && (
        <p className="notice">{procedure.note}</p>
      )}
      {current && (
        <section className="walkthrough">
          <h2>{procedure.supported ? "Paso a paso" : "Método alternativo"}</h2>
          <div className="walkthrough-workspace">
            <div className="step-panel">
              <div className="step-heading">
                <span>
                  Paso {step + 1} de {procedure.steps.length}
                </span>
                <span>{model.label}</span>
              </div>
              <figure className="screen-preview">
                <Instrument
                  family={model.family}
                  screen={current.screen}
                  screenMath={current.screenMath}
                  modelLabel={model.label}
                  view="screen"
                />
                <figcaption>Pantalla al terminar este paso</figcaption>
              </figure>
              <div className="step-copy" aria-live="polite" aria-atomic="true">
                <span className="sr-only">
                  Paso {step + 1} de {procedure.steps.length}.{" "}
                </span>
                <p className="current-instruction">{current.text}</p>
                {!!current.keys?.length && (
                  <div className="key-sequence">
                    <span className="sr-only">Teclas: </span>
                    {current.keys.map((key, index) => (
                      <span key={`${key}-${index}`}>
                        {index > 0 && (
                          <span className="sequence-next" aria-hidden="true">
                            →
                          </span>
                        )}
                        <kbd>{getKeyLabel(key, model.id)}</kbd>
                      </span>
                    ))}
                  </div>
                )}
                <span className="sr-only">Pantalla: {current.screen}</span>
              </div>
              <div className="walkthrough-controls">
                <button
                  aria-disabled={step === 0}
                  onClick={() => step > 0 && setStep(step - 1)}
                >
                  ← Anterior
                </button>
                <button
                  className="primary"
                  aria-disabled={step === procedure.steps.length - 1}
                  onClick={() =>
                    step < procedure.steps.length - 1 && setStep(step + 1)
                  }
                >
                  Siguiente →
                </button>
              </div>
              <progress
                max={procedure.steps.length}
                value={step + 1}
                aria-label="Avance de la guía"
              />
            </div>
            <figure className="step-instrument">
              <Instrument
                family={model.family}
                highlighted={current.keys}
                screen={current.screen}
                screenMath={current.screenMath}
                modelLabel={model.label}
              />
              <figcaption>Las teclas de este paso están resaltadas.</figcaption>
            </figure>
          </div>
          <details className="step-overview">
            <summary>Ver todos los pasos</summary>
            <ol>
              {procedure.steps.map((item, index) => (
                <li key={index}>
                  <button
                    aria-current={step === index ? "step" : undefined}
                    onClick={() => setStep(index)}
                  >
                    {item.text}
                  </button>
                </li>
              ))}
            </ol>
          </details>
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
          Pantallas de referencia, sin emulación. Procedimientos contrastados
          con documentación; no se han probado en una calculadora física.
        </p>
      </section>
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
  );
}
