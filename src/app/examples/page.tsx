"use client";

import Link from "next/link";

import { Button } from "@components/ui/button/button.component";
import { Title } from "@components/ui/title/title.component";
import { useExamples } from "@hooks/useExamples.hook";

import { ExamplesTable } from "./_components/examplesTable";

export default function ExamplesPage() {
  const { examples, isLoading, error } = useExamples();

  return (
    <div className="examples-page">
      <div className="examples-page__header">
        <Title>Examples</Title>
        <Link href="/examples/new">
          <Button>New example</Button>
        </Link>
      </div>
      {error && <p className="form-field__error">{error}</p>}
      <ExamplesTable examples={examples} isLoading={isLoading} />
    </div>
  );
}
