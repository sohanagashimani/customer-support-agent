import {
  REDUCED_MOTION_QUERY,
  REPLY_REVEAL_BACKLOG_TICKS,
  REPLY_REVEAL_CHARS_PER_TICK,
  REPLY_REVEAL_INTERVAL_MS,
} from '../../@constants/chat.constants';

export const createReplyReveal = (onReveal: (text: string) => void) => {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  let pending = '';
  let timer: number | undefined;
  let finishDrain: (() => void) | undefined;

  const cancel = () => {
    pending = '';
    window.clearTimeout(timer);
    timer = undefined;
    finishDrain?.();
    finishDrain = undefined;
  };

  const tick = () => {
    timer = undefined;
    if (!pending) {
      return;
    }

    const target = Math.max(
      REPLY_REVEAL_CHARS_PER_TICK,
      Math.ceil(pending.length / REPLY_REVEAL_BACKLOG_TICKS),
    );
    let end = 0;
    for (const character of pending) {
      end += character.length;
      if (end >= target) {
        break;
      }
    }

    onReveal(pending.slice(0, end));
    pending = pending.slice(end);
    if (!pending && finishDrain) {
      cancel();
      return;
    }
    timer = window.setTimeout(tick, REPLY_REVEAL_INTERVAL_MS);
  };

  return {
    append(text: string) {
      if (reducedMotion) {
        onReveal(text);
        return;
      }
      pending += text;
      if (timer === undefined) {
        tick();
      }
    },
    drain() {
      if (!pending) {
        return Promise.resolve();
      }
      return new Promise<void>(resolve => {
        finishDrain = resolve;
      });
    },
    showAll() {
      if (pending) {
        onReveal(pending);
      }
      cancel();
    },
    cancel,
  };
};
