const repo = 'https://github.com/user-cube/notes';

/** Link para uma issue nova, já com a nota preenchida. Os campos são os ids em .github/ISSUE_TEMPLATE. */
export function issueUrl(template, { title, book, url }) {
  const params = new URLSearchParams({ template: `${template}.yml`, title: `[${book}] ${title}: `, note: url });
  return `${repo}/issues/new?${params}`;
}
