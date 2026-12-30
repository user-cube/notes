const repo = 'https://github.com/user-cube/notes';

/** Link to a new issue with the note filled in. The fields are the ids in .github/ISSUE_TEMPLATE. */
export function issueUrl(template, { title, book, url }) {
  const params = new URLSearchParams({ template: `${template}.yml`, title: `[${book}] ${title}: `, note: url });
  return `${repo}/issues/new?${params}`;
}
