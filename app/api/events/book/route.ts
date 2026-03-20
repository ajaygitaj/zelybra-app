import { NextRequest } from "next/server";
import { EventsController } from "@/backend/modules/events/events.controller";

export async function POST(req: NextRequest) {
  return EventsController.bookTicket(req);
}
