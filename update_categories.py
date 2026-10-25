import re

with open('src/config/categories.ts', 'r') as f:
    content = f.read()

pattern = r"{\s+id: 'meta-tag-checker',\s+name: 'Meta-Tag Checker',\s+slug: 'meta-tag-checker',\s+path: '/meta-tag-checker',\s+description: 'Inspect canonical tags, robots directives, and viewport configurations.',\s+status: 'coming-soon',\s+estimatedTime: 'Phase 4'\s+}"

replacement = """{
        id: 'meta-tag-checker',
        name: 'Meta Tag Generator & Checker',
        slug: 'meta-tag-checker',
        path: '/meta-tag-checker',
        description: 'Generate and inspect title, description, canonical, robots, and OpenGraph/Twitter meta tags instantly.',
        status: 'live',
        keywords: ['meta tag generator', 'seo tags generator', 'html head generator', 'meta tags checker', 'open graph generator'],
        estimatedTime: 'Phase 4'
      }"""

new_content = re.sub(pattern, replacement, content)

with open('src/config/categories.ts', 'w') as f:
    f.write(new_content)
