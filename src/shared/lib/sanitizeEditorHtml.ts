import DOMPurify from 'isomorphic-dompurify';

export const sanitizeEditorHtml = (html: string): string => {
    return DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
            "b",
            "strong",
            "i",
            "em",
            "a",
            "br",
        ],
        ALLOWED_ATTR: [
            "href",
            "target",
            "rel",
        ],
        ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|\/|#)/i,
    });
};