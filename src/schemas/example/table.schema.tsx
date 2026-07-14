import { TextCell } from "@components/ui/dataTable/textCell.component";
import type { DataTableColumn } from "@components/ui/dataTable/dataTable.component";
import type { Example } from "@shared/example.types";
import { formatDate } from "@utils/date.util";

export const exampleTableColumns: DataTableColumn<Example>[] = [
  { key: "name", header: "Name", render: (row) => <TextCell value={row.name} /> },
  { key: "description", header: "Description", render: (row) => <TextCell value={row.description} /> },
  { key: "createdAt", header: "Created", render: (row) => <TextCell value={formatDate(row.createdAt)} /> },
];
