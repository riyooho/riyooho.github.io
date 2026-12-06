// JSON for an inline <script>: a '<' inside a value could otherwise close the tag early.
export const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
