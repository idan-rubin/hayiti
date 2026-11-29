import type { Trip } from '../domain/core.ts';
import { element as el, errorMessage } from './dom.ts';
import { locale } from './language.ts';
import { displayTripTitle, t } from './journal-messages.ts';
import { ask } from './confirm.ts';
const errorCopy = 'לא הצלחנו להתחבר. אפשר לנסות שוב.';
async function send(url: string, body: unknown, options: RequestInit = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
    cache: 'no-store',
    ...options
  });
  const value = await res.json();
  if (!res.ok) throw Error(value.error || errorCopy);
  return value;
}
async function manage(journalId: string, action: Record<string, unknown>) {
  const result = await send('/api/route-links', { ...action, journalId });
  if (!result.relay) return result;
  return send(result.publisher + '/api/route-links?relay', result.relay, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  });
}
const button = (label: string, click: () => void) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.onclick = click;
  return b;
};
export function enableHostedLinks(getTrip: () => Trip | null, getDay: () => string, getJournalId: () => string | null) {
  const block = el('hostedLinks'),
    state = el('hostedStatus'),
    list = el('hostedList');
  const scope = el('linkScope'),
    date = el('linkDay'),
    newButton = el('newHostedLink');
  let sequence = 0,
    pendingId = '',
    latest = '';
  let journalId: string | null = null;
  let trip: Trip | null = null;
  function reset() {
    latest = '';
    pendingId = '';
    el('hostedURL').value = '';
    el('createdLink').hidden = true;
    date.hidden = scope.value !== 'day';
  }
  for (const field of [scope, date, el('includeHostedOrigin'), el('linkLabel')]) field.oninput = reset;
  function isCurrent(epoch: number) {
    return epoch === sequence && el('sharing').open && journalId === getJournalId();
  }
  async function copy(url: string, epoch: number) {
    if (!url || !isCurrent(epoch)) return;
    try {
      await navigator.clipboard.writeText(url);
      if (isCurrent(epoch)) state.textContent = t('הקישור הועתק.');
    } catch {
      if (!isCurrent(epoch)) return;
      const field = el('hostedURL');
      el('createdLink').hidden = false;
      field.value = url;
      field.focus();
      field.select();
      state.textContent = t('אפשר להעתיק את הקישור המסומן.');
    }
  }
  async function refresh(epoch: number, owner: string) {
    const {
      links
    } = await manage(owner, {
      type: 'list'
    });
    if (!isCurrent(epoch)) return;
    list.replaceChildren();
    for (const link of links) {
      const row = document.createElement('li'),
        text = document.createElement('span');
      const day = link.scope === 'day' && link.day ? new Date(link.day + 'T12:00:00Z').toLocaleDateString(locale(), {
        dateStyle: 'medium',
        timeZone: 'UTC'
      }) : t('כל הטיול');
      text.textContent = [link.label, displayTripTitle(link.title), day, link.origin === 'yes' ? t('כולל נקודת יציאה') : '', t('נוצר ב־') + new Date(link.created).toLocaleString(locale(), {
        dateStyle: 'medium',
        timeStyle: 'short'
      })].filter(Boolean).join(' · ');
      const revoke = button(t('ביטול גישה'), async () => {
        if (!await ask(t('לבטל את הגישה? כל מי שקיבל את הקישור הזה יאבד גישה למסלול.'), t('ביטול גישה'))) return;
        if (!isCurrent(epoch)) return;
        revoke.disabled = true;
        try {
          await manage(owner, {
            type: 'revoke',
            id: link.id
          });
          if (!isCurrent(epoch)) return;
          row.remove();
          if (el('hostedURL').value === link.url) reset();
          if (!list.children.length) el('linksHeading').hidden = true;
          state.textContent = t('הגישה בוטלה. הקישור אינו פעיל עוד.');
        } catch (e) {
          if (!isCurrent(epoch)) return;
          state.textContent = t(errorMessage(e) || errorCopy);
          revoke.disabled = false;
        }
      });
      row.append(text, button(t('העתקת קישור'), () => copy(link.url, epoch)), revoke);
      list.append(row);
    }
    el('linksHeading').hidden = !links.length;
  }
  el('sharing').addEventListener('close', () => {
    sequence++;
  });
  el('copyHosted').onclick = () => copy(el('hostedURL').value, sequence);
  el('sendHosted').onclick = async () => {
    const url = el('hostedURL').value, epoch = sequence;
    if (!url || !isCurrent(epoch)) return;
    try {
      await navigator.share({ url });
    } catch (e) {
      if (!(e instanceof Error) || e.name !== 'AbortError') await copy(url, epoch);
    }
  };
  newButton.onclick = async () => {
    const owner = journalId;
    if (!owner || !trip) return;
    if (latest) {
      await copy(latest, sequence);
      return;
    }
    const epoch = sequence;
    pendingId ||= crypto.randomUUID();
    const action = {
      type: 'create',
      id: pendingId,
      tripId: trip.id,
      scope: scope.value,
      day: date.value,
      includeOrigin: el('includeHostedOrigin').checked,
      label: el('linkLabel').value
    };
    newButton.disabled = true;
    el('linkOptions').disabled = true;
    state.textContent = t('יוצר קישור…');
    try {
      const {
        url
      } = await manage(owner, action);
      if (!isCurrent(epoch)) return;
      latest = url;
      el('hostedURL').value = url;
      el('createdLink').hidden = false;
      state.textContent = t('הקישור מוכן לשיתוף.');
      await copy(url, epoch);
      if (isCurrent(epoch)) await refresh(epoch, owner);
    } catch (e) {
      if (isCurrent(epoch)) state.textContent = t(errorMessage(e) || errorCopy);
    } finally {
      if (isCurrent(epoch)) {
        newButton.disabled = false;
        el('linkOptions').disabled = false;
      }
    }
  };
  return () => {
    trip = getTrip();
    journalId = getJournalId();
    const epoch = ++sequence;
    block.hidden = false;
    reset();
    list.replaceChildren();
    state.textContent = '';
    el('linksHeading').hidden = true;
    el('hostedSignIn').hidden = !!journalId;
    el('linkOptions').hidden = !journalId || !trip;
    newButton.hidden = !journalId || !trip;
    newButton.disabled = false;
    el('linkOptions').disabled = false;
    el('sendHosted').hidden = !navigator.share;
    el('includeHostedOrigin').checked = false;
    el('linkLabel').value = '';
    scope.value = 'day';
    date.hidden = false;
    date.value = getDay() || '';
    if (trip) {
      date.min = trip.start;
      date.max = trip.end;
    }
    if (journalId) refresh(epoch, journalId).catch(e => {
      if (isCurrent(epoch)) state.textContent = t(errorMessage(e) || errorCopy);
    });
  };
}
