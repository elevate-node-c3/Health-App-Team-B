import { Injectable } from '@nestjs/common';
import { ArticleRepository } from '@database/models/article/article.repository';

@Injectable()
export class ArticleService {
  constructor(private readonly articleRepository: ArticleRepository) {}

  async getArticles() {
    return this.articleRepository.getAll(
      { isPublished: true },
      {
        select: {
          id: true,
          title: true,
          description: true,
          imageUrl: true,
        },
        order: {
          createdAt: 'DESC',
        },
      },
    );
  }
}
