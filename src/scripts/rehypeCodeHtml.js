/**
 * Stores each highlighted code block as one string of HTML.
 *
 * rehype-prism wraps every keyword and bracket in a span, and MDX turns each
 * span into its own function call. With solutions in ten languages that made
 * pages of 1.5 MB, and `next build` ran out of memory. As a string, a block is
 * one element, and the HTML the reader gets is the same.
 */
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const toHtml = (nodes) =>
  nodes
    .map((node) => {
      if (node.type === 'text') return escape(node.value);
      if (node.type !== 'element' || node.tagName !== 'span') {
        throw new Error(`Unexpected ${node.tagName || node.type} in highlighted code`);
      }
      const names = node.properties.className.join(' ');
      return `<span class="${names}">${toHtml(node.children)}</span>`;
    })
    .join('');

const literal = (value) => ({ type: 'Literal', value, raw: JSON.stringify(value) });

/** The estree for `{ __html: "…" }`, which is what MDX needs for a JSX attribute's value. */
const htmlObject = (html) => ({
  type: 'Program',
  sourceType: 'module',
  comments: [],
  body: [
    {
      type: 'ExpressionStatement',
      expression: {
        type: 'ObjectExpression',
        properties: [
          {
            type: 'Property',
            kind: 'init',
            method: false,
            shorthand: false,
            computed: false,
            key: { type: 'Identifier', name: '__html' },
            value: literal(html),
          },
        ],
      },
    },
  ],
});

const isHighlighted = (node) =>
  node.type === 'element' &&
  node.tagName === 'code' &&
  (node.properties.className || []).some((name) => name.startsWith('language-'));

const storeAsHtml = (parent) => {
  if (!parent.children) return;
  parent.children = parent.children.map((node) => {
    if (parent.tagName !== 'pre' || !isHighlighted(node)) {
      storeAsHtml(node);
      return node;
    }
    const html = toHtml(node.children);
    return {
      type: 'mdxJsxFlowElement',
      name: 'code',
      attributes: [
        { type: 'mdxJsxAttribute', name: 'className', value: node.properties.className.join(' ') },
        {
          type: 'mdxJsxAttribute',
          name: 'dangerouslySetInnerHTML',
          value: {
            type: 'mdxJsxAttributeValueExpression',
            value: `{ __html: ${JSON.stringify(html)} }`,
            data: { estree: htmlObject(html) },
          },
        },
      ],
      children: [],
    };
  });
};

module.exports = () => storeAsHtml;
