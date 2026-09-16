import type { ReactElement } from "react";

import { Title } from "@common/ui/title.component";
import { withBaseClass } from "@common/hocs/withBaseClass.hoc";
import type { IntroProps } from "@shared/example/example.types";

const IntroSection = ({ schema, className }: IntroProps): ReactElement => {
  return (
    <section className={className}>
      <Title>{schema.title}</Title>
      <p className="intro__description">{schema.description}</p>

      <ul className="intro__highlights">
        {schema.highlights.map((highlight) => (
          <li key={highlight.title} className="intro__highlight">
            <h2 className="intro__highlight-title">{highlight.title}</h2>
            <p className="intro__highlight-description">{highlight.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

const Intro = withBaseClass(IntroSection, "intro");

export { Intro };
