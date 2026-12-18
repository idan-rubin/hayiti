import { el, render } from './element.ts';

function section() {
  return el(
    'section',
    {},
    el('h2', {}, 'Try a sample trip'),
    el(
      'p',
      {},
      'In an empty journal choose ',
      el('span', {}, 'Try the sample trip'),
      '. To add it next to your own trips, download the ',
      el('a', { href: '/sample-trip.json', download: '' }, 'Tel Aviv example'),
      ', choose ',
      el('span', {}, 'Sources and import'),
      ', select the JSON file and confirm. Open the list view to move a stop. The example includes card receipts, a taxi ride and a calendar event. Taxi locations are approximate.'
    )
  );
}

function section2() {
  return el(
    'section',
    {},
    el('h2', {}, 'Contact the developer'),
    el(
      'p',
      {},
      'For help or privacy requests, email Idan Rubin at ',
      el('a', { href: 'mailto:rubin.idan@gmail.com' }, 'rubin.idan@gmail.com'),
      '. Include the name of the feature and what happened. Please leave personal trip records and account credentials out of support messages. You can also report a bug in the ',
      el(
        'a',
        { href: 'https://github.com/idan-rubin/hayiti/issues' },
        'Hayiti repository on GitHub'
      ),
      ', where issues are public.'
    )
  );
}

function main() {
  return el(
    'main',
    {},
    el('h1', {}, 'Help with Hayiti'),
    el(
      'section',
      {},
      el('h2', {}, 'Start a journal'),
      el(
        'p',
        {},
        'Open the ',
        el('a', { href: '/journal.html' }, 'journal'),
        ' and choose ',
        el('span', {}, 'New trip'),
        '. Enter a name and dates. Sign in with ChatGPT to keep changes between visits.'
      )
    ),
    section(),
    el(
      'section',
      {},
      el('h2', {}, 'Use the ChatGPT plugin'),
      el(
        'p',
        {},
        'Once installed, ask Hayiti to list your trips, show the stops on a particular day, or save places and dates you provide. When using information from another source, select and approve the itinerary details you want saved.'
      )
    ),
    el(
      'section',
      {},
      el('h2', {}, 'Remove a trip'),
      el(
        'p',
        {},
        'Select the trip and open ',
        el('span', {}, 'Trip settings'),
        '. Choose ',
        el('span', {}, 'Delete trip'),
        ' and confirm. Export a backup first if you want a copy.'
      )
    ),
    section2()
  );
}

export function supportPage() {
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
          el('title', {}, 'Help with Hayiti | Hayiti')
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
