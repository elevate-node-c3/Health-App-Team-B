import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DataSource, EntityManager } from 'typeorm';
import { GuestPromotedEvent } from '../events/guest-promoted.event';
import { GuestMigration, GuestSession, RecentSearch } from '@database';
import { OwnerType } from '@common/enums';

function isUniqueViolation(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: string }).code === '23505';
}


@Injectable()
export class GuestMigrationListener {
  private readonly logger = new Logger(GuestMigrationListener.name);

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
        await this.migrateRecentSearches(manager, session.deviceId, event.userId);
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        this.logger.debug(`Duplicate guest.promoted delivery for ${event.guestId} — ignored.`);
        return;
      }
      throw err;
    }
  }

   private async migrateRecentSearches(manager: EntityManager, deviceId: string, userId: string): Promise<void> {
    await manager.query(
      `INSERT INTO recent_searches (id, "ownerId", "ownerType", term, "createdAt")
       SELECT gen_random_uuid(), $1, 'user', term, now()
       FROM recent_searches
       WHERE "ownerId" = $2 AND "ownerType" = 'guest'
       ON CONFLICT ("ownerId", "ownerType", term)
       DO UPDATE SET "createdAt" = now()`,
      [userId, deviceId],
    );

    await manager.getRepository(RecentSearch).delete({
      ownerId: deviceId,
      ownerType: OwnerType.GUEST,
    });
   }
}
