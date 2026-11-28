// Render only the sanitized public journal feed, using text nodes rather than raw HTML.
function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
}
function renderEntry(e) {
    const article = el("article",undefined,"entry");
    article.id = "entry-" + e.id;
    const head = el("div",undefined,"entry-head");
    const number = el("div",undefined,"number");
    number.append(el("strong",e.id),el("span",e.date));
    const heading = el("div");
    heading.append(el("div","Development record","eyebrow"),el("p",e.phase,"meta"));
    head.append(number,heading);
    const body = el("div",undefined,"entry-body");
    body.append(el("h2",e.title),el("p",e.summary),el("h3","Decisions and research priorities"));
    const list = el("ul");
    for (const d of e.decisions) list.append(el("li",d));
    body.append(list,el("h3","Project setup progress"),el("p",e.progress),el("h3","Validation and next steps"),el("p",e.validation),el("p",e.next));
    if (e.documents.length) {
        body.append(el("h3","Supporting documentation"));
        const docs = el("div",undefined,"documents");
        for (const d of e.documents) {
            const row = el("div",undefined,"document");
            const label = el("div");
            label.append(el("strong",d.title),el("small",d.description));
            row.append(label);
            if (typeof d.url === "string" && /^https:\/\/docs\.google\.com\/document\/d\/[A-Za-z0-9_-]+\/edit$/.test(d.url)) {
                const a = el("a","Read document ↗","document-status");
                a.href = d.url;
                a.target = "_blank";
                a.rel = "noopener noreferrer";
                row.append(a);
            } else row.append(el("span","Awaiting public access","document-status"));
            docs.append(row);
        }
        body.append(docs);
    }
    article.append(head,body);
    return article;
}
const status = document.getElementById("status");
try {
    const response = await fetch("./journal.json",{cache:"no-cache"});
    if (!response.ok) throw Error("Journal unavailable");
    const data = await response.json();
    if (data.schemaVersion !== 1 || !Array.isArray(data.entries)) throw Error("Invalid journal");
    const nodes = data.entries.map(renderEntry);
    document.getElementById("entries").replaceChildren(...nodes);
    status.textContent = nodes.length ? "" : "No published entries yet.";
    status.hidden = nodes.length > 0;
} catch (error) {
    status.textContent = "The journal could not be loaded. Please try refreshing the page.";
    console.error(error);
}
