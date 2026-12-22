/** File name of a book's local cover: the title before ":" as a slug. */
export function coverSlug(title) {
  return title
    .split(/\s*[:(]\s*/)[0]
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
