import { Injectable } from "@nestjs/common";
import { Article } from "./article.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { BaseRepository } from "@common";

@Injectable()
export class ArticleRepository extends BaseRepository<Article>{

    constructor(
        @InjectRepository(Article) articleRepo: Repository<Article>
    ){
        super(articleRepo)
    }
}