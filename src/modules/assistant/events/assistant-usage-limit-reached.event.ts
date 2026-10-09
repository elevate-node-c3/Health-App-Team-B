export type AssistantUsageLimitType =
  | 'DAILY_MESSAGES'
  | 'MONTHLY_SPEND';

export class AssistantUsageLimitReachedEvent {
  constructor(
    public readonly userId: string | null,

    public readonly deviceId: string,

    public readonly actorType:
      | 'PATIENT'
      | 'GUEST',

    public readonly limit: number,

    public readonly limitType:
      AssistantUsageLimitType,
  ) {}
}