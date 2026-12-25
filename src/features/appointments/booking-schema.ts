import { z } from "zod";

export const bookingSchema = z.object({
  leadId: z.string().min(1, "Choose a lead."),
  propertyId: z.string().min(1, "Choose a property."),
  agentId: z.string().min(1, "Choose an agent."),
  date: z.string().min(1, "Choose a date."),
  startsAt: z.string().min(1, "Choose an available time."),
  notes: z.string().max(300, "Keep notes under 300 characters."),
});

export type BookingValues = z.infer<typeof bookingSchema>;
