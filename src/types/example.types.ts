export interface Example {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface CreateExampleDto {
  name: string;
  description: string;
}

export interface UpdateExampleDto {
  name?: string;
  description?: string;
}

export interface ExampleFilters {
  search?: string;
}
