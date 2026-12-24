import rehypeCodeHtml from '../../../scripts/rehypeCodeHtml';

const span = (name: string, ...children: unknown[]) => ({
  type: 'element',
  tagName: 'span',
  properties: { className: ['token', name] },
  children,
});
const text = (value: string) => ({ type: 'text', value });
const block = (...children: unknown[]) => ({
  type: 'root',
  children: [
    {
      type: 'element',
      tagName: 'pre',
      properties: { className: ['language-cpp'] },
      children: [
        {
          type: 'element',
          tagName: 'code',
          properties: { className: ['language-cpp'] },
          children,
        },
      ],
    },
  ],
});

/* eslint-disable @typescript-eslint/no-explicit-any */
const stored = (tree: any) => {
  rehypeCodeHtml()(tree);
  return tree.children[0].children[0];
};

describe('rehypeCodeHtml', () => {
  it('stores a highlighted block as one string, with its characters escaped', () => {
    const code = stored(
      block(
        text('vector'),
        span('operator', text('<')),
        text('int> a && '),
        span('string', text('"\\n"')),
      ),
    );

    expect(code.name).toBe('code');
    expect(code.children).toEqual([]);
    expect(code.attributes[0]).toMatchObject({ name: 'className', value: 'language-cpp' });
    expect(code.attributes[1].value.data.estree.body[0].expression.properties[0].value.value).toBe(
      'vector<span class="token operator">&lt;</span>int&gt; a &amp;&amp; <span class="token string">"\\n"</span>',
    );
  });

  it('refuses anything but highlighted text, so markup is never lost', () => {
    const link = { type: 'element', tagName: 'a', properties: {}, children: [text('x')] };
    expect(() => stored(block(link))).toThrow('Unexpected a in highlighted code');
  });

  it('leaves inline code alone', () => {
    const inline = { type: 'element', tagName: 'code', properties: {}, children: [text('x')] };
    const tree = {
      type: 'root',
      children: [{ type: 'element', tagName: 'p', properties: {}, children: [inline] }],
    };
    rehypeCodeHtml()(tree);
    expect(tree.children[0].children[0]).toBe(inline);
  });
});
