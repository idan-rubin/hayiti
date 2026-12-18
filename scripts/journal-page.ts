import { el, render, slot } from './element.ts';

function head() {
  return el(
    'head',
    {},
    el('meta', { charset: 'utf-8' }),
    el('meta', { name: 'referrer', content: 'no-referrer' }),
    el('meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }),
    el('meta', { name: 'theme-color', content: '#123d32' }),
    el('title', {}, 'Hayiti | Travel journal'),
    el('meta', { name: 'application-name', content: 'Hayiti' }),
    el('meta', { name: 'apple-mobile-web-app-title', content: 'Hayiti' }),
    el('link', { rel: 'icon', type: 'image/png', href: 'hayiti-icon.png?v=3' }),
    el('link', { rel: 'apple-touch-icon', href: 'hayiti-icon.png?v=3' }),
    el('link', { rel: 'stylesheet', href: 'vendor/leaflet.css' }),
    el('link', { rel: 'stylesheet', href: 'vendor/maplibre-gl.css' }),
    el('link', { rel: 'stylesheet', href: 'journal.css' })
  );
}

function nav() {
  return el(
    'nav',
    {},
    el(
      'button',
      { id: 'share', 'aria-label': 'Share', title: 'Share' },
      el(
        'svg',
        {
          viewBox: '0 0 20 20',
          width: '18',
          height: '18',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        el('path', {
          d: 'M10 12V3m0 0L6.5 6.5M10 3l3.5 3.5M4 11v4.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V11'
        })
      ),
      el('span', {}, 'Share')
    ),
    el(
      'a',
      {
        id: 'login',
        hidden: '',
        href: '/signin-with-chatgpt?return_to=%2Fjournal.html',
        target: '_top'
      },
      el('span', { class: 'header-full' }, 'Sign in with ChatGPT'),
      el('span', { class: 'header-short' }, 'Sign in')
    ),
    el(
      'button',
      {
        type: 'button',
        id: 'menuButton',
        class: 'icon',
        popovertarget: 'menu',
        'aria-label': 'Menu',
        title: 'Menu'
      },
      el(
        'svg',
        {
          viewBox: '0 0 20 20',
          width: '18',
          height: '18',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        el('path', { d: 'M3 6h14M3 10h14M3 14h14' })
      )
    )
  );
}

function divMenu() {
  return el(
    'div',
    { id: 'menu', popover: '' },
    el(
      'button',
      {
        type: 'button',
        id: 'wholeTrip',
        role: 'switch',
        'aria-checked': 'false',
        'aria-controls': 'map',
        popovertarget: 'menu',
        popovertargetaction: 'hide',
        hidden: ''
      },
      el('span', {}, 'Whole trip'),
      el('i')
    ),
    el(
      'label',
      {},
      el('span', {}, 'Map style'),
      el(
        'select',
        { id: 'mapStyle' },
        el('option', { value: 'streets' }, 'Streets'),
        el('option', { value: 'satellite' }, 'Satellite'),
        el('option', { value: 'terrain' }, 'Terrain')
      )
    ),
    el(
      'label',
      {},
      el('span', {}, 'Language'),
      el(
        'select',
        { id: 'languageSwitch' },
        el('option', { value: 'en', lang: 'en' }, 'English'),
        el('option', { value: 'he', lang: 'he' }, 'עברית')
      )
    ),
    el(
      'button',
      { type: 'button', id: 'export', popovertarget: 'menu', popovertargetaction: 'hide' },
      el('span', {}, 'Back up trip'),
      el(
        'svg',
        {
          viewBox: '0 0 20 20',
          width: '18',
          height: '18',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        el('path', {
          d: 'M10 3v9m0 0L6.5 8.5M10 12l3.5-3.5M4 11v4.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V11'
        })
      )
    ),
    el(
      'button',
      { type: 'button', id: 'logout', hidden: '' },
      el('span', {}, 'Sign out'),
      el(
        'svg',
        {
          viewBox: '0 0 20 20',
          width: '18',
          height: '18',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        el('path', {
          d: 'M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8m0-6h9m0 0-3.5-3.5M17 10l-3.5 3.5'
        })
      )
    ),
    el(
      'div',
      { class: 'beta-links' },
      el('a', { href: 'support.html' }, 'Support'),
      el('a', { href: 'privacy.html' }, 'Privacy'),
      el('a', { href: 'terms.html' }, 'Terms of use'),
      el('span', {}, 'Hayiti · Beta')
    )
  );
}

function divWelcome() {
  return el(
    'div',
    { id: 'welcome', hidden: '' },
    el('h3', { class: 'chat-first' }, 'Build your trip in ChatGPT'),
    el(
      'p',
      { class: 'chat-first' },
      'Connect hayiti in chat and ask “Where did I go in Tel Aviv last week?” Include where you stayed and which sources to use. Review the stops in chat, then open your map here with the same account.'
    ),
    el('h3', { class: 'file-first' }, 'Rebuild a trip from what you already have'),
    el(
      'p',
      { class: 'file-first' },
      'Card charges, emailed receipts and calendar events each carry a place and a date. Hayiti lines them up on a map, one day at a time.'
    ),
    el(
      'div',
      { class: 'actions' },
      el(
        'a',
        { class: 'chat-first', href: 'https://chatgpt.com/', target: '_blank', rel: 'noopener' },
        'Open ChatGPT'
      ),
      el(
        'button',
        { id: 'trySample', 'data-requires-journal': '', disabled: '' },
        'Try the sample trip'
      ),
      el(
        'button',
        { id: 'welcomeNew', 'data-requires-journal': '', disabled: '' },
        'Start a new trip'
      )
    )
  );
}

function detailsOther() {
  return el(
    'details',
    { id: 'other', open: '', hidden: '' },
    el('summary', { id: 'otherSummary' }, 'More about this day'),
    el(
      'section',
      { id: 'unlocatedEntries', 'aria-labelledby': 'unlocatedHeading', hidden: '' },
      el('h3', { id: 'unlocatedHeading' }),
      el('ul', { id: 'unlocatedList' })
    ),
    el(
      'section',
      { id: 'reviewEntries', 'aria-labelledby': 'reviewHeading', hidden: '' },
      el('h3', { id: 'reviewHeading' }),
      el('ul', { id: 'reviewList' })
    ),
    el(
      'section',
      { id: 'remoteEntries', 'aria-labelledby': 'remoteHeading', hidden: '' },
      el('h3', { id: 'remoteHeading' }),
      el('ul', { id: 'otherList' })
    )
  );
}

function sectionListcard() {
  return el(
    'section',
    { class: 'listcard' },
    el(
      'div',
      { class: 'listhead' },
      el('h2', { id: 'listTitle' }, 'Stops along the way'),
      el('span', { id: 'count' })
    ),
    el(
      'div',
      { class: 'day-summary' },
      el(
        'details',
        { id: 'dayStats', hidden: '' },
        el('summary', {}, el('span', { id: 'walkSummary' }), el('span', { id: 'statStops' })),
        el(
          'div',
          { class: 'stat-detail' },
          el('p', { id: 'walkTime' }),
          el('p', { id: 'walkCoverage' }),
          el('p', { id: 'longestWalk' })
        )
      ),
      el('span', { id: 'dayProgress', 'aria-hidden': 'true' }),
      el('button', { type: 'button', id: 'reviewDay', 'aria-controls': 'other', hidden: '' })
    ),
    el(
      'div',
      { class: 'listbody' },
      el('p', { id: 'dayNote', class: 'sub' }),
      divWelcome(),
      el('ol', { id: 'stops' }),
      detailsOther()
    )
  );
}

function sectionToolbar() {
  return el(
    'section',
    { class: 'toolbar' },
    el('button', { id: 'add', class: 'primary' }, '＋ Stop'),
    el(
      'button',
      {
        id: 'import',
        'data-requires-journal': '',
        disabled: '',
        'aria-haspopup': 'dialog',
        'aria-label': 'Sources and import'
      },
      el('span', { class: 'action-full' }, 'Sources and import'),
      el('span', { class: 'action-short' }, 'Sources'),
      el('span', { id: 'connections', hidden: '' })
    ),
    el(
      'button',
      {
        id: 'organize',
        class: 'icon',
        'aria-label': 'Suggest walking order',
        title: 'Suggest walking order'
      },
      el(
        'svg',
        {
          viewBox: '0 0 20 20',
          width: '18',
          height: '18',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true'
        },
        el('path', { d: 'M6 4v12m0 0-3-3m3 3 3-3M14 16V4m0 0-3 3m3-3 3 3' })
      )
    )
  );
}

function mainPanel() {
  return el(
    'main',
    { id: 'panel' },
    el('button', { type: 'button', id: 'sheetHandle' }),
    ' ',
    el(
      'div',
      { class: 'top' },
      el(
        'div',
        { class: 'trip-title' },
        el('h1', { id: 'title' }, 'My trips'),
        el(
          'span',
          { class: 'trip-switch' },
          el('select', { id: 'trips', 'aria-label': 'Select a trip' })
        )
      ),
      el(
        'div',
        { class: 'actions' },
        el(
          'button',
          { id: 'settings', class: 'icon', 'aria-label': 'Trip settings', title: 'Trip settings' },
          el(
            'svg',
            {
              viewBox: '0 0 20 20',
              width: '18',
              height: '18',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '1.8',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'aria-hidden': 'true'
            },
            el('path', { d: 'M3 6h7M16 6h1M3 14h1M10 14h7' }),
            el('circle', { cx: '13', cy: '6', r: '2.2' }),
            el('circle', { cx: '7', cy: '14', r: '2.2' })
          )
        ),
        el(
          'button',
          {
            id: 'newTrip',
            class: 'icon',
            'data-requires-journal': '',
            disabled: '',
            'aria-label': 'New trip',
            title: 'New trip'
          },
          el(
            'svg',
            {
              viewBox: '0 0 20 20',
              width: '18',
              height: '18',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '1.8',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'aria-hidden': 'true'
            },
            el('path', { d: 'M10 4v12M4 10h12' })
          )
        )
      )
    ),
    ' ',
    el('div', { id: 'range', class: 'sub' }),
    el('div', { id: 'status', role: 'status' }),
    el('button', { id: 'discardDraft', hidden: '' }, 'Discard unreadable draft'),
    el('button', { id: 'retryLoad', hidden: '' }, 'Try again'),
    ' ',
    el(
      'section',
      { id: 'routeGone', class: 'route-state', hidden: '' },
      el('h2', {}, 'This shared route isn’t available'),
      el(
        'p',
        {},
        'The link was revoked or is incomplete. Ask the person who sent it for a new one.'
      ),
      el('a', { href: 'journal.html' }, 'Start your own trip journal')
    ),
    ' ',
    el(
      'div',
      { class: 'daybar' },
      el(
        'div',
        { class: 'date-control', hidden: '' },
        el('div', {
          id: 'dayReel',
          role: 'spinbutton',
          tabindex: '0',
          'aria-label': 'Route date',
          'aria-valuemin': '1'
        }),
        el(
          'span',
          { class: 'date-menu' },
          el('select', { id: 'tripDate', 'aria-label': 'Choose from the list of dates' })
        )
      )
    ),
    ' ',
    sectionListcard(),
    ' ',
    sectionToolbar()
  );
}

function detailsMoreStop() {
  return el(
    'details',
    { id: 'moreStop', class: 'more' },
    el('summary', {}, 'More details'),
    el(
      'div',
      { class: 'fields' },
      el(
        'label',
        {},
        'Source',
        el(
          'select',
          { name: 'source' },
          el('option', { value: '' }, 'Not recorded'),
          el('option', { value: 'manual' }, 'Manual entry'),
          el('option', { value: 'whatsapp' }, 'WhatsApp'),
          el('option', { value: 'ticket' }, 'Ticket or reservation'),
          el('option', { value: 'transfer' }, 'Bank transfer'),
          el('option', { value: 'email' }, 'Email'),
          el('option', { value: 'calendar' }, 'Calendar'),
          el('option', { value: 'card' }, 'Card charge'),
          el('option', { value: 'diary' }, 'Personal recollection'),
          el('option', { value: 'taxi' }, 'Taxi receipt'),
          el('option', { value: 'photo' }, 'Photo')
        )
      ),
      el(
        'label',
        {},
        'Time of day',
        el(
          'select',
          { name: 'slot' },
          el('option', { value: '' }, 'Estimate from the route'),
          el('option', { value: 'morning' }, 'Morning'),
          el('option', { value: 'midday' }, 'Midday'),
          el('option', { value: 'evening' }, 'Evening'),
          el('option', { value: 'night' }, 'Night')
        )
      ),
      ' ',
      el(
        'label',
        {},
        'Entry type',
        el(
          'select',
          { name: 'kind' },
          el('option', { value: 'visit' }, 'Route stop'),
          el('option', { value: 'uncertain' }, 'Visit to confirm'),
          el('option', { value: 'remote' }, 'Remote purchase'),
          el('option', { value: 'origin' }, 'Starting point'),
          el('option', { value: 'pickup' }, 'Taxi pickup'),
          el('option', { value: 'dropoff' }, 'Taxi drop-off')
        )
      ),
      ' ',
      el(
        'label',
        { class: 'review-field' },
        'Reason for review',
        el('input', { dir: 'auto', name: 'reviewReason', maxlength: '240' })
      ),
      ' ',
      el(
        'label',
        {},
        'Map coordinates (latitude, longitude)',
        el('input', { name: 'coords', placeholder: '32.08, 34.78', dir: 'ltr' })
      ),
      el(
        'label',
        {},
        'Link to another stop on the same day',
        el('select', { name: 'linkStop' }, el('option', { value: '' }, 'Separate stop'))
      )
    )
  );
}

function formEditForm() {
  return el(
    'form',
    { id: 'editForm' },
    el(
      'div',
      { class: 'dh' },
      el('h2', { id: 'editTitle' }, 'Stop details'),
      el('button', { type: 'button', 'data-close': '' }, 'Close')
    ),
    el(
      'div',
      { class: 'fields' },
      el(
        'label',
        {},
        'Place or event name',
        el('input', { dir: 'auto', name: 'name', required: '', maxlength: '160' })
      ),
      el('label', {}, 'Date', el('input', { type: 'date', name: 'date', required: '' })),
      el('label', {}, 'Address', el('input', { dir: 'auto', name: 'address', maxlength: '400' })),
      el('label', {}, 'Time, if known', el('input', { type: 'time', name: 'time' }))
    ),
    ' ',
    el(
      'div',
      { class: 'actions pin-actions' },
      el('button', { id: 'findPlace', type: 'button' }, 'Find address on map'),
      el('button', { id: 'pick', type: 'button' }, 'Choose a point on the map'),
      el('span', { id: 'pinState', class: 'sub' })
    ),
    el('div', { id: 'georesults', class: 'places', role: 'status' }),
    el(
      'label',
      { class: 'check' },
      el('input', { type: 'checkbox', name: 'approx' }),
      'Approximate location'
    ),
    el('label', {}, 'Note', el('textarea', { dir: 'auto', name: 'notes', rows: '2' })),
    el(
      'fieldset',
      { class: 'photobox' },
      el('legend', {}, 'Photo or ticket'),
      el(
        'label',
        { class: 'filelabel' },
        'Choose a photo or use the camera',
        el('input', { type: 'file', id: 'photo', accept: 'image/*' })
      ),
      el('div', { id: 'photoPanel', hidden: '' }),
      el('span', { id: 'photoStatus', role: 'status' })
    ),
    ' ',
    detailsMoreStop(),
    el(
      'div',
      { class: 'actions form-actions' },
      el('button', { class: 'primary' }, 'Save'),
      el('button', { id: 'removeStop', type: 'button' }, 'Delete stop')
    )
  );
}

function formTripForm() {
  return el(
    'form',
    { id: 'tripForm' },
    el(
      'div',
      { class: 'dh' },
      el('h2', { id: 'configTitle' }, 'My trip'),
      el('button', { type: 'button', 'data-close': '' }, 'Close')
    ),
    el(
      'label',
      {},
      'Trip name',
      el('input', { dir: 'auto', name: 'title', required: '', maxlength: '100' })
    ),
    el(
      'div',
      { class: 'fields' },
      el('label', {}, 'Start date', el('input', { name: 'start', type: 'date', required: '' })),
      el('label', {}, 'End date', el('input', { name: 'end', type: 'date', required: '' }))
    ),
    el(
      'label',
      {},
      'Daily starting point',
      el('input', { dir: 'auto', name: 'home', placeholder: 'Apartment or hotel address' })
    ),
    el(
      'div',
      { class: 'actions pin-actions' },
      el('button', { id: 'findHome', type: 'button' }, 'Find address on map'),
      el('span', { id: 'homeState', class: 'sub' })
    ),
    el('div', { id: 'homeResults', class: 'places', role: 'status' }),
    el(
      'details',
      { id: 'moreTrip', class: 'more' },
      el('summary', {}, 'More settings'),
      el(
        'label',
        {},
        'Starting coordinates, if known',
        el('input', { name: 'coords', placeholder: '32.08, 34.78', dir: 'ltr' })
      ),
      el(
        'label',
        {},
        'Visit rules (one per line)',
        el('textarea', {
          dir: 'auto',
          name: 'rules',
          rows: '4',
          placeholder: 'Café name | morning\nRestaurant name before bar name'
        })
      )
    ),
    el(
      'div',
      { class: 'actions form-actions' },
      el('button', { class: 'primary' }, 'Save'),
      el('button', { id: 'deleteTrip', type: 'button', hidden: '' }, 'Delete trip')
    )
  );
}

function divConnected() {
  return el(
    'div',
    { id: 'connected' },
    el('h3', {}, 'Match visits with ChatGPT'),
    el(
      'p',
      {},
      'With Hayiti connected in your chat, ChatGPT can read the sources you authorize and add stops to this trip. Choose the sources to include. Before saving, review the places and visit details and approve the ones you want in your journal.'
    ),
    el('div', { id: 'checkRows' }),
    el(
      'label',
      { class: 'check' },
      el('input', { type: 'checkbox', value: 'Finances', checked: '' }),
      'Finances transactions'
    ),
    el('label', { class: 'check' }, el('input', { type: 'checkbox', value: 'Gmail' }), 'Gmail'),
    el(
      'label',
      { class: 'check' },
      el('input', { type: 'checkbox', value: 'Google Calendar' }),
      'Google Calendar'
    ),
    el(
      'label',
      { class: 'check' },
      el('input', { type: 'checkbox', value: 'Google Drive' }),
      'Google Drive and attached tickets'
    ),
    el(
      'div',
      { class: 'actions' },
      el('button', { id: 'copyPrompt', class: 'primary' }, 'Copy sync request'),
      el('a', { href: 'https://chatgpt.com/', target: '_blank', rel: 'noopener' }, 'Open ChatGPT'),
      el('button', { id: 'reload' }, 'Refresh journal')
    ),
    el('div', { id: 'promptResult' })
  );
}

function divPaste() {
  return el(
    'div',
    { id: 'paste', hidden: '' },
    el(
      'p',
      {},
      'Paste a WhatsApp reservation, email, or event details. You can edit the name, date, and address before saving.'
    ),
    el(
      'label',
      {},
      'Message source',
      el(
        'select',
        { id: 'pasteSource' },
        el('option', { value: 'whatsapp' }, 'WhatsApp'),
        el('option', { value: 'email' }, 'Email'),
        el('option', { value: 'ticket' }, 'Ticket'),
        el('option', { value: 'manual' }, 'Free text')
      )
    ),
    el('textarea', { id: 'pasted', rows: '6', placeholder: 'Event name, date, time, and address' }),
    el('button', { id: 'parseText', class: 'primary' }, 'Review and edit')
  );
}

function dialogSources() {
  return el(
    'dialog',
    { id: 'sources', 'aria-labelledby': 'sourcesTitle' },
    el(
      'div',
      { class: 'dh' },
      el('h2', { id: 'sourcesTitle' }, 'Sources and import'),
      el('button', { 'data-close': '' }, 'Close')
    ),
    el(
      'div',
      { class: 'tabs', role: 'tablist' },
      el('button', { role: 'tab', 'data-tab': 'connected' }, 'Connected accounts'),
      el(
        'button',
        { role: 'tab', 'data-tab': 'files', 'data-requires-journal': '', disabled: '' },
        'Files'
      ),
      el(
        'button',
        { role: 'tab', 'data-tab': 'paste', 'data-requires-journal': '', disabled: '' },
        'Paste'
      )
    ),
    ' ',
    divConnected(),
    ' ',
    el(
      'div',
      { id: 'files', hidden: '' },
      el(
        'p',
        {},
        'Import a photo, ticket, email (.eml), transaction file (.csv), calendar (.ics), or trip backup. CSV files need columns for the date and business name. You can also include an address, time, and coordinates.'
      ),
      el('input', { type: 'file', id: 'file', accept: '.json,.csv,.ics,.eml,.txt,image/*' }),
      el('div', { id: 'preview' })
    ),
    ' ',
    divPaste()
  );
}

function fieldsetLinkOptions() {
  return el(
    'fieldset',
    { id: 'linkOptions' },
    el(
      'label',
      {},
      'What to share',
      el(
        'select',
        { id: 'linkScope' },
        el('option', { value: 'day' }, 'One day'),
        el('option', { value: 'trip' }, 'Entire trip')
      )
    ),
    ' ',
    el('label', {}, 'Day to share', el('input', { type: 'date', id: 'linkDay' })),
    el(
      'label',
      {},
      'Link name (only visible to you)',
      el('input', { id: 'linkLabel', maxlength: '64', placeholder: 'For example, Sharon' })
    ),
    ' ',
    el(
      'label',
      { class: 'check' },
      el('input', { id: 'includeHostedOrigin', type: 'checkbox' }),
      'Include the starting point and the route from it'
    )
  );
}

function sectionHostedLinks() {
  return el(
    'section',
    { id: 'hostedLinks', class: 'share-choice', hidden: '' },
    el('h3', {}, 'Route viewing link'),
    ' ',
    el(
      'p',
      {},
      'Anyone with this link can see the stops you choose. You can revoke access here at any time.'
    ),
    ' ',
    el(
      'a',
      {
        id: 'hostedSignIn',
        hidden: '',
        href: '/signin-with-chatgpt?return_to=%2Fjournal.html',
        target: '_top'
      },
      'Sign in with ChatGPT to manage links'
    ),
    ' ',
    fieldsetLinkOptions(),
    ' ',
    el('button', { type: 'button', id: 'newHostedLink', class: 'primary' }, 'Create and copy link'),
    ' ',
    el(
      'div',
      { id: 'createdLink', hidden: '' },
      el('input', { id: 'hostedURL', 'aria-label': 'Viewing link', readonly: '', dir: 'ltr' }),
      el(
        'div',
        { class: 'actions' },
        el('button', { id: 'copyHosted' }, 'Copy'),
        el('button', { id: 'sendHosted' }, 'Send')
      )
    ),
    ' ',
    el('p', { id: 'hostedStatus', role: 'status' }),
    el('h4', { id: 'linksHeading', hidden: '' }, 'My active links'),
    el('ul', { id: 'hostedList' })
  );
}

function sectionTripChoice() {
  return el(
    'section',
    { class: 'share-choice', id: 'tripChoice', hidden: '' },
    el('h3', {}, 'My trip'),
    el(
      'p',
      {},
      'A map of ',
      el('bdi', { id: 'shareTripTitle' }),
      ', including the dates and stops. Your photos, notes, and charges stay in your journal.'
    ),
    el(
      'label',
      { class: 'check', id: 'originOption' },
      el('input', { id: 'shareOrigin', type: 'checkbox' }),
      'Include the starting point and the route from it'
    ),
    el(
      'div',
      { class: 'actions' },
      el('a', { id: 'downloadTrip', download: '' }, 'Download route'),
      el('button', { id: 'sendTrip', class: 'primary', hidden: '' }, 'Send route')
    )
  );
}

function dialogSharing() {
  return el(
    'dialog',
    { id: 'sharing', 'aria-labelledby': 'sharingTitle' },
    el(
      'div',
      { class: 'dh' },
      el('h2', { id: 'sharingTitle' }, 'What would you like to share?'),
      el('button', { 'data-close': '' }, 'Close')
    ),
    ' ',
    sectionHostedLinks(),
    ' ',
    sectionTripChoice(),
    ' ',
    el(
      'section',
      { class: 'share-choice' },
      el('h3', {}, 'Trip journal app'),
      el(
        'p',
        {},
        'A blank copy of Hayiti. Anyone who receives it can create trips and save them in their browser.'
      ),
      el(
        'div',
        { class: 'actions' },
        el('a', { id: 'downloadApp', href: 'Hayiti.zip', download: 'Hayiti.zip' }, 'Download app'),
        el('button', { id: 'sendApp', class: 'primary', hidden: '' }, 'Send app')
      )
    ),
    ' ',
    el(
      'p',
      { class: 'share-help' },
      'Open the ZIP file, then open the HTML file inside it in your browser.'
    ),
    el('p', { id: 'shareStatus', role: 'status' }),
    ' ',
    el('button', { id: 'shareLink', class: 'site-link' }, 'Copy a link to the Hayiti site')
  );
}

export function journalPage() {
  return (
    '<!doctype html>\n' +
    render(
      el(
        'html',
        { lang: 'en', dir: 'ltr' },
        head(),
        el(
          'body',
          {},
          el(
            'section',
            { class: 'mapcard', 'aria-label': 'Map' },
            el('div', { id: 'map', 'aria-label': 'Map of stops' }),
            el(
              'div',
              { class: 'legend' },
              el('i'),
              ' Estimated walk ',
              el('i', { class: 'ride' }),
              ' Taxi ',
              el('i', { class: 'guessed' }),
              ' Estimated order'
            )
          ),
          ' ',
          el(
            'header',
            {},
            el(
              'div',
              { class: 'brand' },
              el('img', {
                class: 'brand-signature',
                src: 'hayiti-signature.png',
                width: '588',
                height: '148',
                alt: 'hayiti',
                lang: 'en'
              })
            ),
            nav(),
            ' ',
            divMenu()
          ),
          ' ',
          mainPanel(),
          ' ',
          el('dialog', { id: 'edit', 'aria-labelledby': 'editTitle' }, formEditForm()),
          ' ',
          el('dialog', { id: 'config', 'aria-labelledby': 'configTitle' }, formTripForm()),
          ' ',
          dialogSources(),
          ' ',
          dialogSharing(),
          ' ',
          el(
            'dialog',
            { id: 'confirmBox', role: 'alertdialog', 'aria-labelledby': 'confirmText' },
            el('p', { id: 'confirmText' }),
            el(
              'div',
              { class: 'actions' },
              el('button', { id: 'confirmYes', class: 'primary', type: 'button' }),
              el('button', { id: 'confirmNo', type: 'button' })
            )
          ),
          slot('map library'),
          slot('journal entry')
        )
      )
    ) +
    '\n'
  );
}
