import { EventEmitter } from 'events';
import { EMPTY, type Observable, fromEvent, map, merge } from 'rxjs';

import { Injectable, Logger, type MessageEvent, type OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class NotiSseService implements OnModuleDestroy {
  private readonly logger = new Logger(NotiSseService.name);
  private readonly emitter = new EventEmitter();

  constructor() {}

  async onModuleDestroy() {
    this.emitter.removeAllListeners();
  }

  subscribeToChannel(channel: string): Observable<MessageEvent> {
    return fromEvent(this.emitter, channel).pipe(map((data: any) => ({ data }) as MessageEvent));
  }

  emitToChannel(channel: string, message: any) {
    this.emitter.emit(channel, {
      topic: channel,
      ...message,
    });
  }

  sendMessageToClient(userId: string, topics: string[]): Observable<MessageEvent> {
    return merge(
      this.subscribeToChannel(`user:${userId}`),
      topics.length > 0 ? merge(...topics.map(t => this.subscribeToChannel(`topic:${t}`))) : EMPTY,
    );
  }
}
