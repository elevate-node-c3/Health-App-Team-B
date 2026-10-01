import { cardDto } from "../../card/DTOs/card.dto";


export class PaymentDto {
  cardId?:string
  paymentMethodId?:string
  saveCard?: boolean;
  card?: cardDto;
  idempotencyKey:string
}