// Wraps every Markdown/MDX table in a box that scrolls sideways on its own,
// so a wide table never makes the whole page scroll on a phone. The box is
// focusable and labelled so keyboard users can scroll it (WCAG 2.1.1).
// A Sätteri hast plugin (Astro 7's default Markdown processor).
export default function tableScroll() {
  return {
    name: 'table-scroll',
    element: {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Table, scrolls sideways' },
          children: [],
        });
      },
    },
  };
}
