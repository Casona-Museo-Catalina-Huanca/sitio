// Viewer token used to read draft content in draft mode. It has no NEXT_PUBLIC_ prefix, so it
// stays on the server. Without it the public site still works, but live preview can't enable.
export const token = process.env.SANITY_API_READ_TOKEN;
