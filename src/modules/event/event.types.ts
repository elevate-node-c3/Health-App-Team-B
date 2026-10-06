export const EVENTS = {
  PRESCRIPTION_ISSUED: 'prescription.issued',
} as const;

export interface PrescriptionIssuedEvent {
  prescriptionId: string;
  appointmentId: string;
  userId: string;
}