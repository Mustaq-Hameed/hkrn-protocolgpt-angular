import { soaMarkdownToHtml } from './soa-markdown.util';

describe('soaMarkdownToHtml', () => {
  it('returns empty string for empty input', () => {
    expect(soaMarkdownToHtml('')).toBe('');
  });

  it('renders a Markdown table as an HTML table', () => {
    const md = ['| Assessment | Screening | Baseline |', '| --- | --- | --- |', '| BCVA | X | X |'].join('\n');
    const html = soaMarkdownToHtml(md);
    expect(html).toContain('<table>');
    expect(html).toContain('<th>Assessment</th>');
    expect(html).toContain('<td>BCVA</td>');
    expect(html).not.toContain('| --- |'); // separator row dropped
  });

  it('renders headings, bold and bullet lists', () => {
    const html = soaMarkdownToHtml('## Footnotes\n- **BCVA** at every visit\n- FAF at baseline');
    expect(html).toContain('<h3>Footnotes</h3>');
    expect(html).toContain('<strong>BCVA</strong>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
  });

  it('escapes raw HTML so content is rendered as text, not markup', () => {
    const html = soaMarkdownToHtml('A <script>alert(1)</script> note');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('strips stray code fences', () => {
    expect(soaMarkdownToHtml('```\nplain text\n```')).toBe('<p>plain text</p>');
  });
});
