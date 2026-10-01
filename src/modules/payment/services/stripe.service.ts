import { BadRequestException, GoneException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import type { Request } from 'express';
import { User, UsersRepository } from '@modules/users';

@Injectable()
export class StripeService {

  private readonly stripe: Stripe;
  private readonly webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  constructor(
    private readonly usersRepository:UsersRepository
  ){
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }


  async payment(amount: number, paymentMethodId: string , holdId:string ,  idempotencyKey:string): Promise<Stripe.PaymentIntent> {
    return this.stripe.paymentIntents.create({
        amount: amount * 100,
        currency: 'egp',
        payment_method: paymentMethodId,
        confirm: true,
        metadata: {
        holdId,
      },
    },
  
    {idempotencyKey}

  );
  }
  

  verifyAndExtractEvent(req: Request, signature: string): Stripe.Event {
    try {
      const event = this.stripe.webhooks.constructEvent(JSON.stringify(req.body), signature, this.webhookSecret);
      
      return event;
    } catch (err) {
      throw new BadRequestException(`Webhook verification failed: ${(err as Error).message}`);
    }
  }


  async getOrCreateStripeCustomer(userId: string) {

    
    const user = await this.usersRepository.getOne({id:userId})

    if (!user) throw new GoneException('you are un authorized')

    if (user.stripeCustomerId) return user.stripeCustomerId

    const customer = await this.stripe.customers.create({
      metadata: {
        userId,
      },
    });

    user.stripeCustomerId = customer.id
    await this.usersRepository.create(user)

    return customer.id;
  }


  async attachPaymentMethod(paymentMethodId:string , stripeCustomerId :string): Promise<Stripe.PaymentMethod>{
    return await this.stripe.paymentMethods.attach(paymentMethodId , {customer: stripeCustomerId} )
  }


}

