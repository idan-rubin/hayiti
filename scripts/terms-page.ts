import { el, render } from './element.ts';

function main() {
  return el(
    'main',
    {},
    el('h1', {}, 'Terms of use'),
    el(
      'section',
      {},
      el('h2', {}, 'Using the beta'),
      el(
        'p',
        {},
        'Hayiti is provided by Idan Rubin for maintaining a personal travel journal. You can create trips, record places you visited and edit their order. Features may change during the beta.'
      )
    ),
    el(
      'section',
      {},
      el('h2', {}, 'Your content'),
      el(
        'p',
        {},
        'You retain your rights to the information you add. You authorize Hayiti to process it to save, display, export or share the itinerary as you request. Only add material you may use and share.'
      )
    ),
    el(
      'section',
      {},
      el('h2', {}, 'Checking a route'),
      el(
        'p',
        {},
        'Map positions, walking estimates and the order inferred from past visits may be approximate. Review imported information before saving or sharing it. Use current local directions when traveling.'
      )
    ),
    el(
      'section',
      {},
      el('h2', {}, 'Export and support'),
      el(
        'p',
        {},
        'You can export your trip from the journal. A file you send to someone else is a separate copy. For help, contact ',
        el(
          'a',
          { href: 'https://hayiti-beta.cocoacoati256.chatgpt.site/support.html' },
          'Hayiti support'
        ),
        '.'
      )
    )
  );
}

export function termsPage() {
  return (
    '<!doctype html>\n' +
    render(
      el(
        'html',
        { lang: 'en' },
        el(
          'head',
          {},
          el('meta', { charset: 'utf-8' }),
          el('meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }),
          el('link', { rel: 'stylesheet', href: '/publisher.css' }),
          el('title', {}, 'Terms of use | Hayiti')
        ),
        el(
          'body',
          {},
          el(
            'header',
            {},
            el('div', {}, el('img', { src: '/hayiti-icon.png', alt: '' }), 'Hayiti · Beta')
          ),
          main(),
          el(
            'footer',
            {},
            el('a', { href: '/' }, 'Journal'),
            el('a', { href: '/support.html' }, 'Support'),
            el('a', { href: '/privacy.html' }, 'Privacy'),
            el('a', { href: '/terms.html' }, 'Terms')
          )
        )
      )
    ) +
    '\n'
  );
}
