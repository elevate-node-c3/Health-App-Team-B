import { Repository, FindOptionsWhere, FindOneOptions, FindManyOptions, DeepPartial, ObjectLiteral } from 'typeorm';

export class BaseRepository<T extends ObjectLiteral> {
  constructor(private readonly repository: Repository<T>) {}

  public createQueryBuilder(alias: string) {
    return this.repository.createQueryBuilder(alias);
  }

  public async create(item: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(item);
    return this.repository.save(entity);
  }

  public async getOne(
    where: FindOptionsWhere<T> | FindOptionsWhere<T>[],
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

  /**
   * Updates exactly one record. Throws if `where` matches zero or more than
   * one row, so it's safe to trust the returned row as "the" affected row.
   * Only use this when `where` targets a unique/PK column.
   */
  public async updateOne(where: FindOptionsWhere<T>, partialEntity: DeepPartial<T>): Promise<T | null> {
    const result = await this.repository.update(where, partialEntity as any);

    if (result.affected !== undefined && result.affected !== null) {
      if (result.affected > 1) {
        throw new Error(
          `updateOne matched ${result.affected} rows for entity ${this.repository.metadata.name} — expected exactly 1. Use updateAll if this is intentional.`,
        );
      }
      if (result.affected === 0) {
        return null;
      }
    }

    return this.repository.findOne({ where });
  }

  /**
   * Updates every record matching `where`. Use this when the filter may
   * legitimately match multiple rows (e.g. a foreign key like userId).
   * Returns the count of affected rows instead of a single entity, since
   * there's no single "the" row to hand back.
   */
  public async updateAll(where: FindOptionsWhere<T>, partialEntity: DeepPartial<T>): Promise<number> {
    const result = await this.repository.update(where, partialEntity as any);
    return result.affected ?? 0;
  }

  public async findMany(where: FindOptionsWhere<T>, options: Omit<FindManyOptions<T>, 'where'> = {}): Promise<T[]> {
    return this.repository.find({
      where,
      ...options,
    });
  }

  public async delete(where: FindOptionsWhere<T>): Promise<void> {
    await this.repository.delete(where);
  }
}
