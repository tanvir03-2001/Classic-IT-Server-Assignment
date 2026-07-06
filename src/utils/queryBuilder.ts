import { FilterQuery, Model, QueryOptions } from "mongoose";

export interface QueryOptionsInput {
  search?: string;
  searchFields?: string[];
  page?: number;
  limit?: number;
  sort?: string;
  filter?: Record<string, unknown>;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export class QueryBuilder<T> {
  private model: Model<T>;
  private query: FilterQuery<T>;
  private options: QueryOptions;

  constructor(model: Model<T>) {
    this.model = model;
    this.query = {};
    this.options = {};
  }

  search(search?: string, fields: string[] = []) {
    if (search && fields.length > 0) {
      this.query.$or = fields.map((field) => ({
        [field]: { $regex: search, $options: "i" },
      })) as FilterQuery<T>["$or"];
    }
    return this;
  }

  filter(filters?: Record<string, unknown>) {
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          (this.query as Record<string, unknown>)[key] = value;
        }
      });
    }
    return this;
  }

  sort(sort?: string) {
    if (sort) {
      const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
      const sortOrder = sort.startsWith("-") ? -1 : 1;
      this.options.sort = { [sortField]: sortOrder } as QueryOptions["sort"];
    } else {
      this.options.sort = { createdAt: -1 } as QueryOptions["sort"];
    }
    return this;
  }

  async paginate(page = 1, limit = 10): Promise<PaginatedResult<T>> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.model.find(this.query, null, this.options).skip(skip).limit(limit),
      this.model.countDocuments(this.query),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findAll(): Promise<T[]> {
    return this.model.find(this.query, null, this.options);
  }
}
