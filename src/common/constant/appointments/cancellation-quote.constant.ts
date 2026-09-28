import { CancellationType } from "@common/enums";

export interface CancellationQuote {
  userId: string;
  appointmentId: string;
  cancellationType: CancellationType;
  appointmentStartsAt: string;
}
