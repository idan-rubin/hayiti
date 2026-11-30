import { element as el } from './dom.ts';
import { language } from './language.ts';

let pendingAnswer: ((answer: boolean) => void) | undefined;

export function closeConfirmation(answer = false) {
  el('confirmBox').close();
  pendingAnswer?.(answer);
  pendingAnswer = undefined;
}

export function ask(message: string, action: string): Promise<boolean> {
  closeConfirmation();
  const box = el('confirmBox');
  el('confirmText').textContent = message;
  el('confirmYes').textContent = action;
  el('confirmNo').textContent = language === 'he' ? 'ביטול' : 'Cancel';
  return new Promise(resolve => {
    pendingAnswer = resolve;
    box.oncancel = event => { event.preventDefault(); closeConfirmation(); };
    el('confirmYes').onclick = () => closeConfirmation(true);
    el('confirmNo').onclick = () => closeConfirmation();
    box.showModal();
  });
}

export function showError(message: string, fallback: (message: string) => void) {
  const open = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]:not(#confirmBox)')].at(-1);
  if (!open) {
    fallback(message);
    return;
  }
  let note = open.querySelector<HTMLElement>('.form-error');
  if (!note) {
    note = document.createElement('p');
    note.className = 'form-error';
    note.setAttribute('role', 'alert');
    const heading = open.querySelector('.dh');
    if (heading) heading.after(note);
    else open.prepend(note);
  }
  note.textContent = message;
  note.scrollIntoView({ block: 'nearest' });
}

export function clearError(dialog: HTMLElement) {
  dialog.querySelector('.form-error')?.remove();
}
