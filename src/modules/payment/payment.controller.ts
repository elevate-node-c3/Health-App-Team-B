import {Controller,Post,Body, UseGuards,Req,Headers, Res} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard, Userdecorator } from '@common';
import { StripeService } from './services/stripe.service';
import type { Request } from 'express';
import Stripe from 'stripe'; 
import { cardDto } from '../card/DTOs/card.dto';
import { PaymentDto } from './dto/payment.dto';




@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly stripeService: StripeService,
  ) {}


  @UseGuards(AuthGuard)
  @Post('payment')
  async confirm( @Body() paymentDto:PaymentDto , @Userdecorator('id') userId: string) {
    return await this.paymentService.payment(paymentDto , userId );
     
  }

  @UseGuards(AuthGuard)
  @Post('save-card')
  async saveCard(@Userdecorator('id') userId: string ,@Body() paymentDto:PaymentDto  ){

    this.paymentService.createNewCard( paymentDto , userId )
  }

  @Post('webhook')
  async handleStripeWebhook(@Headers('stripe-signature') signature: string,@Req() req: Request ) {

    const event =  this.stripeService.verifyAndExtractEvent(req.body,signature)
    
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      await this.paymentService.handleSuccessfulPayment(paymentIntent)

      return { received: true }
    }

    
  }




}