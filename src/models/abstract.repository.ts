import {
  Repository,
  FindOptionsWhere,
  FindOneOptions,
  FindManyOptions,
  DeepPartial,
} from 'typeorm';

/**
 * A generic repository that provides common database operations
 * for any TypeORM entity.
 *
 * T represents the entity type (e.g. User, Admin, Customer).
 */
export class AbstractRepository<T extends object> {
  constructor(private readonly repository: Repository<T>) {}

  public async create(item: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(item);
    return this.repository.save(entity);
  }

  /**
   * Finds a single record that matches the given filter.
   */
  public async getOne(
    where: FindOptionsWhere<T>,
    options: Omit<FindOneOptions<T>, 'where'> = {},
  ): Promise<T | null> {
    return this.repository.findOne({ where, ...options });
  }

  public async getAll(
    where: FindOptionsWhere<T>,
    options: Omit<FindManyOptions<T>, 'where' | 'skip' | 'take'> = {},
    query: { page?: number; limit?: number } = {},
  ): Promise<T[]> {
    const limit = Math.max(1, Number(query.limit) || 10);
    const page = Math.max(1, Number(query.page) || 1);
    const skip = (page - 1) * limit;

    return this.repository.find({
      where,
      ...options,
      take: limit,
      skip,
    });
  }

  public async updateOne(
    where: FindOptionsWhere<T>,
    partialEntity: DeepPartial<T>,
  ): Promise<T | null> {
    await this.repository.update(where, partialEntity as any);
    return this.repository.findOne({ where });
  }
}