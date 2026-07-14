"use client";

import { useRouter } from "next/navigation";

import { Card } from "@components/ui/card/card.component";
import { FormBuilder } from "@components/ui/formBuilder/formBuilder.component";
import { Title } from "@components/ui/title/title.component";
import { useExamples } from "@hooks/useExamples.hook";
import { useForm } from "@hooks/useForm.hook";
import { exampleFormFields } from "@schemas/example/form.schema";

export default function NewExamplePage() {
  const router = useRouter();
  const { addExample } = useExamples();
  const { values, errors, handleChange, handleSubmit } = useForm(exampleFormFields);

  const onSubmit = handleSubmit(async (formValues) => {
    await addExample({ name: formValues.name, description: formValues.description });
    router.push("/examples");
  });

  return (
    <div className="new-example-page">
      <Card>
        <Title>New example</Title>
        <FormBuilder
          fields={exampleFormFields}
          values={values}
          errors={errors}
          onChange={handleChange}
          onSubmit={onSubmit}
          submitLabel="Create"
        />
      </Card>
    </div>
  );
}
