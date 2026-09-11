import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { DataSource } from "typeorm";
import { GuestPromotedEvent } from "../events/guest-promoted.event";
import { GuestMigration } from "@models/common/guest-migration.entity";
import { GuestSession } from "@models/common/guest-session.entity";

function isUniqueViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: string }).code === '23505';
}

function dedupeKey(s: { query: string; filters?: Record<string, unknown> | null }) {
  return `${s.query.trim().toLowerCase()}|${JSON.stringify(s.filters ?? {})}`;
}

@Injectable()
export class GuestMigrationListener {
    private readonly logger =  new Logger(GuestMigrationListener.name);

    constructor(private readonly datasource: DataSource) {}

    @OnEvent('guest.session.promoted')
    async handleGuestSessionPromoted(event: GuestPromotedEvent) {
        try {
      await this.datasource.transaction(async (manager) => {
        await manager.getRepository(GuestMigration).insert({
          guestId: event.guestId,
          userId: event.userId,
          status: 'done',
        });

        const session = await manager.getRepository(GuestSession).findOne({
          where: { id: event.guestId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!session) {
          await manager
            .getRepository(GuestMigration)
            .update({ guestId: event.guestId }, { status: 'skipped_no_guest' });
          this.logger.warn(`Guest ${event.guestId} not found during migration — skipped.`);
          return;
        }

        if (session.claimedByUserId && session.claimedByUserId !== event.userId) {
          await manager
            .getRepository(GuestMigration)
            .update({ guestId: event.guestId }, { status: 'skipped_conflict' });
          this.logger.warn(
            `Guest ${event.guestId} already claimed by ${session.claimedByUserId}, ` +
              `not migrating into ${event.userId}.`,
          );
          return;
        }

        session.claimedByUserId = event.userId;
        await manager.save(session);
      });
        } catch (err) {

            if (isUniqueViolation(err)) {
            this.logger.debug(`Duplicate guest.promoted delivery for ${event.guestId} — ignored.`);
            return;
        }
        throw err;        }
    }
}