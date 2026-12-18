/** Small build-time renderer. Only the template selects tags and attribute names. */
type Tag = keyof HTMLElementTagNameMap | keyof SVGElementTagNameMap;
type Attributes = Readonly<Record<string, string | number | boolean>>;
type Child = string | ElementNode | Placeholder;
interface Placeholder {
  slot: 'map library' | 'journal entry';
}
export function slot(name: Placeholder['slot']): Placeholder {
  return { slot: name };
}
interface ElementNode {
  tag: Tag;
  attrs: Attributes;
  children: Child[];
}

export function el(tag: Tag, attrs: Attributes = {}, ...children: Child[]): ElementNode {
  return { tag, attrs, children };
}

const voidTags = new Set<Tag>([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr'
]);

function escape(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function render(...children: Child[]): string {
  return children
    .map((child) => {
      if (typeof child === 'string') return escape(child);
      if ('slot' in child) return '<!-- ' + child.slot + ' -->';
      const { tag, attrs, children: nested } = child;
      let start = '<' + tag;
      for (const [name, value] of Object.entries(attrs)) {
        if (!/^[a-z][a-z0-9:-]*$/i.test(name)) throw new Error('Invalid attribute name: ' + name);
        if (value === false) continue;
        start += ' ' + name;
        if (value !== true) start += '="' + escape(String(value)) + '"';
      }
      if (voidTags.has(tag)) {
        if (nested.length) throw new Error(tag + ' cannot contain children');
        return start + '>';
      }
      return start + '>' + render(...nested) + '</' + tag + '>';
    })
    .join('');
}
