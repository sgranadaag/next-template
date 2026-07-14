import { ApiCore } from "@core/api.core";
import type {
  CreateExampleDto,
  Example,
  ExampleFilters,
  UpdateExampleDto,
} from "@shared/example.types";

interface ExampleListResponse {
  data: Example[];
  total: number;
}

/**
 * Reference implementation of a domain service. Copy this shape (extend ApiCore,
 * one method per operation) when adding a new entity to a project built from this template.
 */
class ExampleService extends ApiCore {
  getExamples(filters?: ExampleFilters): Promise<ExampleListResponse> {
    const query = filters?.search ? `?search=${encodeURIComponent(filters.search)}` : "";
    return this.get<ExampleListResponse>(`/examples${query}`);
  }

  getExampleById(id: string): Promise<Example> {
    return this.get<Example>(`/examples/${id}`);
  }

  createExample(dto: CreateExampleDto): Promise<Example> {
    return this.post<Example>("/examples", dto);
  }

  updateExample(id: string, dto: UpdateExampleDto): Promise<Example> {
    return this.patch<Example>(`/examples/${id}`, dto);
  }

  deleteExample(id: string): Promise<void> {
    return this.delete<void>(`/examples/${id}`);
  }
}

export const exampleService = new ExampleService();
