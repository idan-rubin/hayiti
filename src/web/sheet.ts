import { language } from './language.ts';

export type SheetStop = 'peek' | 'half' | 'full';

const order: SheetStop[] = ['peek', 'half', 'full'];

/** Must match the sheet's media query in journal.css. */
export const sheetLayout = '(max-width: 559px), (max-width: 820px) and (min-height: 541px)';

// A finger can stray this many pixels and still be tapping.
const slop = 10;
// The rate, per millisecond, of the critically damped spring that brings the sheet to rest.
const spring = .02;
// A flick sends the sheet toward the height its speed would carry it to in this many milliseconds.
const carry = 250;

interface SheetParts {
  panel: HTMLElement;
  handle: HTMLButtonElement;
  /** The trip's name. It drags the sheet as the handle does. */
  heading: HTMLElement;
  /** The day's stops, which scroll. */
  list: HTMLElement;
  /** The day's actions. They keep to the edge of the screen while the sheet moves. */
  foot: HTMLElement;
  /** What a full sheet covers. */
  behind: HTMLElement;
}

/**
 * On a narrow screen with height to spare the panel is a sheet over the map, resting at one of three heights.
 * A finger on the handle or the heading drags it, and it comes to rest at the height the finger was sending it to.
 * A tap there raises or lowers it, and the up and down arrow keys step through all three heights.
 * A moving sheet is laid out once, at its full height, and a transform sinks it below the edge of the screen,
 * so no frame of the movement waits for a layout.
 * On a wide screen the panel sits beside the route and this height is unused.
 * `onSettle` runs once the sheet rests where the traveler sent it, with the height it left.
 */
export function createSheet({ panel, handle, heading, list, foot, behind }: SheetParts, peek: () => number, preview: () => number, onSettle: (from: SheetStop) => void) {
  const narrow = matchMedia(sheetLayout);
  const portrait = matchMedia('(orientation: portrait) and (min-height: 541px) and (max-width: 820px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let stop: SheetStop = 'half',
    rested: SheetStop = stop,
    scrollAtRest = 0,
    drag: { pointer: number, y: number, from: number, moved: boolean, caught: boolean, trail: [time: number, y: number][] } | null = null,
    dragged = false,
    // While the sheet moves: the height it is laid out at, the lowest it rests, and how far the foot rises before it meets the heading.
    box = 0,
    low = 0,
    rise = 0,
    // What carries the sheet and its foot to rest, and what carries the parts inside it to their new places.
    flight: Animation[] = [],
    glides: Animation[] = [];
  // The full sheet leaves the bar above it uncovered. The lowest stop is as tall as the caller says the trip's heading is.
  const heights = () => {
    const full = Math.max(240, innerHeight - 64);
    // Fit the first visits at rest when possible, leaving at least a quarter of the portrait screen for the map.
    const day = portrait.matches ? Math.min(preview(), innerHeight * .75) : 0;
    return { peek: Math.min(full, Math.max(96, peek())), half: Math.ceil(Math.max(innerHeight * .55, day)), full };
  };
  // The map's credit and legend stand on this height. While the sheet moves it is the lowest the sheet will go, so they wait behind it.
  const ground = (pixels: number) => document.documentElement.style.setProperty('--sheet', pixels + 'px');
  const shift = (pixels: number) => `translateY(${pixels}px)`;
  const lift = (sink: number) => -Math.min(sink, rise);
  const showing = () => box - new DOMMatrixReadOnly(getComputedStyle(panel).transform).m42;
  // The moving sheet is taller than the one that rests. Room under the stops keeps them scrolled as a sheet of this height holds them.
  const lay = (height: number) => { list.style.paddingBlockEnd = (box - height) + 'px'; };
  function mark() {
    document.body.dataset.sheet = stop;
    // A full sheet covers the map, so the keyboard skips the controls and pins behind it.
    behind.inert = narrow.matches && stop === 'full';
    handle.setAttribute('aria-expanded', String(stop === 'full'));
    handle.setAttribute('aria-label', stop === 'full'
      ? language === 'he' ? 'הקטנת הרשימה כדי לראות את המפה' : 'Lower the list to see the map'
      : language === 'he' ? 'הגדלת הרשימה' : 'Raise the list');
  }
  function land() {
    for (const animation of [...flight.splice(0), ...glides.splice(0)]) animation.cancel();
    rested = stop;
    box = 0;
    panel.style.height = panel.style.transform = foot.style.transform = list.style.paddingBlockEnd = '';
    delete document.body.dataset.sheetMoving;
    mark();
    ground(heights()[stop]);
  }
  /** Takes the sheet off its resting height, or out of the air, and returns how much of it shows. */
  function loosen() {
    if (box) {
      const shown = showing();
      for (const animation of flight.splice(0)) animation.cancel();
      place(shown);
      return shown;
    }
    const shown = panel.getBoundingClientRect().height;
    scrollAtRest = list.scrollTop;
    box = heights().full;
    document.body.dataset.sheetMoving = '';
    // In a short window the lowered sheet is no scroller, and a browser may hand back the offset it had before.
    if (stop === 'peek') panel.scrollTop = 0;
    panel.style.height = box + 'px';
    lay(shown);
    return shown;
  }
  function gauge() {
    low = heights().peek;
    rise = foot.offsetTop - panel.scrollTop - low;
  }
  function place(shown: number) {
    panel.style.transform = shift(box - shown);
    foot.style.transform = shift(lift(box - shown));
  }
  // What a change of height can move: the parts of the sheet, seated from its top, and the parts of the list, seated from the list's.
  const parts = () => [
    ...Array.from(panel.children).filter(part => part !== foot).map(part => [part, panel] as const),
    ...Array.from(list.children, part => [part, list] as const)
  ];
  const seat = ([part, frame]: readonly [Element, Element]) =>
    part.getClientRects().length ? part.getBoundingClientRect().top - frame.getBoundingClientRect().top : NaN;
  function go(next: SheetStop, speed = 0, done?: () => void) {
    drag = null;
    const returning = next === rested && stop !== rested;
    const from = loosen(), moved = parts(), seats = moved.map(seat);
    for (const animation of glides.splice(0)) animation.cancel();
    stop = next;
    mark();
    const to = heights()[next], away = from - to, push = speed + spring * away;
    lay(to);
    // A taller layout can clamp the scroll offset. The original layout can hold it again.
    if (returning) list.scrollTop = scrollAtRest;
    gauge();
    ground(Math.min(from, to));
    const times: number[] = [];
    for (let time = 0; !still.matches && (Math.abs(away) + Math.abs(push) * time) * Math.exp(-spring * time) > .5; time += 16) times.push(time);
    if (times.length < 2) {
      land();
      done?.();
      return;
    }
    // The new height can show or hide lines of the heading and hold the stops at another scroll. Each part glides from where it was.
    const slips = moved.map((part, index) => seats[index] - seat(part));
    const course = (at: (time: number, decay: number) => number, last: number) =>
      [...times.map(time => at(time, Math.exp(-spring * time))), last].map(pixels => ({ transform: shift(pixels) }));
    // The sheet may run past a lower height and come back. Past its full height it would leave the foot of the screen bare.
    const sink = (time: number, decay: number) => Math.max(0, box - to - (away + push * time) * decay);
    const timing = { duration: times.length * 16, fill: 'forwards' } as const;
    flight = [
      panel.animate(course(sink, box - to), timing),
      foot.animate(course((time, decay) => lift(sink(time, decay)), lift(box - to)), timing)
    ];
    glides = moved.flatMap(([part], index) => Math.abs(slips[index]) > .5
      ? [part.animate(course((time, decay) => slips[index] * (1 + spring * time) * decay, 0), timing)] : []);
    flight[0].onfinish = () => {
      land();
      done?.();
    };
  }
  function settle(next: SheetStop, speed = 0) {
    const from = rested;
    go(next, speed, () => onSettle(from));
  }
  const grips = (target: EventTarget | null): target is Element => narrow.matches && target instanceof Element
    && (handle.contains(target) || (heading.contains(target) && !target.closest('button, select, a')));
  panel.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || !grips(event.target)) return;
    // A finger on a moving sheet stops it there, and lifting it is no tap.
    const caught = flight.length > 0;
    for (const animation of [...flight, ...glides]) {
      animation.pause();
      // A pause alone waits for the next frame. Setting the time holds the sheet where it is now.
      animation.currentTime = animation.currentTime;
    }
    drag = { pointer: event.pointerId, y: event.clientY, from: 0, moved: false, caught, trail: [[event.timeStamp, event.clientY]] };
    dragged = caught;
    event.target.setPointerCapture(event.pointerId);
  });
  panel.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.pointer) return;
    drag.trail = [...drag.trail.filter(([time]) => event.timeStamp - time < 100), [event.timeStamp, event.clientY]];
    if (!drag.moved) {
      const reach = event.clientY - drag.y;
      if (Math.abs(reach) < slop) return;
      drag.moved = dragged = true;
      // Only the allowance for a tap comes off the finger's travel, however far its first move went.
      drag.y += Math.sign(reach) * slop;
      drag.from = loosen();
      gauge();
      ground(low);
    }
    place(Math.max(low, Math.min(box, drag.from + drag.y - event.clientY)));
  });
  function release(event: PointerEvent) {
    if (event.pointerId !== drag?.pointer) return;
    const { moved, caught, trail } = drag;
    drag = null;
    if (!moved && !caught) return;
    const recent = trail.filter(([time]) => event.timeStamp - time < 100);
    const span = recent.length > 1 ? recent.at(-1)![0] - recent[0][0] : 0;
    const speed = span ? (recent[0][1] - recent.at(-1)![1]) / span : 0;
    const all = heights(), shown = showing(), stops = order.map(name => all[name]);
    // A flick carries the sheet no further than the next height on its way.
    const aim = speed > 0
      ? Math.min(shown + speed * carry, ...stops.filter(height => height > shown), all.full)
      : Math.max(shown + speed * carry, ...stops.filter(height => height < shown), all.peek);
    settle(order.reduce((best, next) => Math.abs(all[next] - aim) < Math.abs(all[best] - aim) ? next : best), speed);
  }
  panel.addEventListener('pointerup', release);
  panel.addEventListener('pointercancel', release);
  panel.addEventListener('click', event => {
    // The click that ends a drag has already been answered. One from the keyboard follows no drag.
    if (!grips(event.target) || (event.detail && dragged)) return;
    settle(stop === 'half' ? 'full' : 'half');
  });
  function raiseForFocus(target: EventTarget | null) {
    if (!narrow.matches || stop !== 'peek' || !(target instanceof HTMLElement) || target === handle || !panel.contains(target)) return;
    // Measured from the top of the sheet, so the answer is the same while the sheet is still on its way down.
    const row = target.getBoundingClientRect(), top = panel.getBoundingClientRect().top;
    if (row.top >= top && row.bottom <= top + heights().peek) return;
    go('half', 0, () => {
      onSettle('peek');
      if (document.activeElement === target) target.scrollIntoView({ block: 'nearest' });
    });
  }
  panel.addEventListener('focusin', event => raiseForFocus(event.target));
  handle.addEventListener('keydown', event => {
    const step = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = order[Math.max(0, Math.min(order.length - 1, order.indexOf(stop) + step))];
    if (next !== stop) settle(next);
  });
  addEventListener('resize', () => {
    drag = null;
    land();
  });
  narrow.addEventListener('change', () => raiseForFocus(document.activeElement));
  land();
  return {
    get stop() {
      return stop;
    },
    get narrow() {
      return narrow.matches;
    },
    /**
     * How much of the map the sheet covers, known before it has come to rest.
     * A full sheet hides the whole map, so this is the half height the handle lowers it to next.
     */
    get cover() {
      return narrow.matches ? heights()[stop === 'full' ? 'half' : stop] : 0;
    },
    rest: (next: SheetStop) => go(next),
    /** Measures the resting height again and names the handle in the journal's language. A moving sheet measures as it lands. */
    refresh() {
      if (box) mark();
      else land();
    }
  };
}
