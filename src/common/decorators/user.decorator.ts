import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const Userdecorator = createParamDecorator((data: string, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest();
  return data ? request.user[data] : request.user;
});
