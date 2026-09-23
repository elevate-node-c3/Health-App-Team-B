import { OwnerType } from "@common/enums";
import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface RequestOwner{
  ownerId: string;
  ownerType: OwnerType; 
}

export const Owner = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): RequestOwner => {
      const request = ctx.switchToHttp().getRequest();
      const user = request.user;

      if (user?.isGuest) {
        return {
          ownerId: user.deviceId,
          ownerType: OwnerType.GUEST,
        };
      }

      return {
        ownerId: user.id,
        ownerType: OwnerType.USER
      }
  }
  
)