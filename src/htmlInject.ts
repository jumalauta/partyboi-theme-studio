// Splice an HTML snippet in immediately after the opening <body ...> tag.
// Used by InfoScreen to inject theme.json `injectBody` content before the
// document is handed to the iframe.
export const injectIntoBody = (doc: string, snippet: string | undefined): string => {
    if (!snippet) return doc;
    return doc.replace(/<body([^>]*)>/i, `<body$1>${snippet}`);
};
