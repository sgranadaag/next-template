"use client";

import { DataTable } from "@components/ui/dataTable/dataTable.component";
import { exampleTableColumns } from "@schemas/example/table.schema";
import type { Example } from "@shared/example.types";

interface ExamplesTableProps {
  examples: Example[];
  isLoading: boolean;
}

export function ExamplesTable({ examples, isLoading }: ExamplesTableProps) {
  return (
    <DataTable
      columns={exampleTableColumns}
      data={examples}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      emptyMessage="No examples yet. Create one to get started."
    />
  );
}
