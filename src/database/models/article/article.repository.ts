import { Injectable } from "@nestjs/common";
import { AbstractRepository } from "../abstract.repository";
import { Article } from "./article.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class ArticleRepository extends AbstractRepository<Article>{

    constructor(
        @InjectRepository(Article) articleRepo: Repository<Article>
    ){
        super(articleRepo)
    }
}