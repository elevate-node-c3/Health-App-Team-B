import z from "zod";




export const CreateAppointmentHoldSchema = z.object({
    doctorClinicId:z.uuid({
        message: 'Doctor clinic ID must be a valid UUID'
    }),

    appointmentDate:z.iso.date({
        message: 'Appointment date must be a valid date'
    }),

    startTime:z.string({
        message:'Start time is required'
    })
})

export type CreateAppointmentHoldDto  = z.infer<typeof CreateAppointmentHoldSchema>