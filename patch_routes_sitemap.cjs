const fs = require('fs');
const path = './src/config/routesData.js';
let content = fs.readFileSync(path, 'utf8');

const newRoute = `
  // 18. Sitemap XML Validator
  {
    slug: "sitemap-xml-validator",
    path: "/sitemap-xml-validator",
    title: "Sitemap XML Validator & Builder | SwiftKitHub",
    metaDescription: "Validate your XML sitemap for syntax errors or build a fresh sitemap with perfectly escaped XML entities.",
    h1: "Sitemap XML Validator & Builder",
    subtitle: "Validate sitemap schema, parse &lt;loc&gt; tags, or generate perfectly escaped XML from raw URLs.",
    targetKeyword: "Sitemap XML Validator",
    shortTitle: "Sitemap Validator",
    badge: "Free SEO Tool • Zero Server Pings • 100% Client-Side",
    category: "seo",
    faqs: [
      { question: "What is an XML Sitemap?", answer: "An XML Sitemap is a file that lists a website's important pages, making sure search engines can find and crawl them all." },
      { question: "Why do URLs need escaping in an XML Sitemap?", answer: "XML requires special characters like &amp; and &lt; to be escaped so the parser does not interpret them as markup. For example, an ampersand (&amp;) in a URL must be encoded as &amp;amp;." }
    ]
  },
`;

if (!content.includes('slug: "sitemap-xml-validator"')) {
    content = content.replace("export const ALL_ROUTES = [", "export const ALL_ROUTES = [" + newRoute);
    fs.writeFileSync(path, content);
}
