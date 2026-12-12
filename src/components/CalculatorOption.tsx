import { Instrument } from "./Instrument";
import { Arrow } from "./GuideUI";
import { families } from "../data/calculators";

type Family = (typeof families)[number];

export function CalculatorOption({
  family,
  choose,
}: {
  family: Family;
  choose: (id: string) => void;
}) {
  return (
    <section className={`calculator-option ${family.id}`}>
      <div className="option-illustration">
        <Instrument family={family.id} modelLabel={family.representative} />
      </div>
      <div className="option-details">
        <div className="option-title">
          <h2>{family.name}</h2>
          <p className="generation">
            {family.generation.replace("Casio ", "")}
          </p>
        </div>
        <button
          className="primary"
          aria-label={`Elegir ${family.name}`}
          onClick={() => choose(family.id)}
        >
          <span>Elegir</span>
          <Arrow />
        </button>
      </div>
    </section>
  );
}
