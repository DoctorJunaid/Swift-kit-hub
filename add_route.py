import re

with open('src/config/routesData.js', 'r') as f:
    content = f.read()

new_route = """
  // 23. Meta Tag Generator
  {
    slug: "meta-tag-checker",
    path: "/meta-tag-checker",
    title: "Meta Tag Generator & Checker — Free Online SEO Tool | SwiftKitHub",
    metaDescription: "Free Meta Tag Generator and Checker online. No ads, no signup. Create and validate HTML head tags, Open Graph, and Twitter Cards instantly.",
    h1: "Meta Tag Generator & Checker: SEO <head> Tag Builder",
    subtitle: "Free online meta tag generator. Build, inspect, and copy perfectly formatted HTML <head> tags, Open Graph tags, and Twitter Cards. No ads, no signup.",
    targetKeyword: "Meta Tag Generator Online Free",
    shortTitle: "Meta Tag Generator",
    badge: "Technical SEO Suite • 100% Client-Side • No Ads",
    category: "core",
    faqs: [
      { question: "What is the optimal length for a title tag?", answer: "The optimal length for an SEO title tag is generally between 50 and 60 characters to avoid truncation on Google search engine result pages (SERPs)." },
      { question: "How long should a meta description be?", answer: "Meta descriptions should typically be between 150 and 160 characters. This length provides enough detail without being cut off in search results." },
      { question: "What are Open Graph tags used for?", answer: "Open Graph (OG) tags dictate how your webpage appears when shared on social media platforms like Facebook, LinkedIn, and Discord, allowing you to set a specific title, description, and image." }
    ]
  }
]
"""

# Insert the new route before the closing bracket of ALL_ROUTES
new_content = re.sub(r'\]\s*;?\s*$', new_route, content)

with open('src/config/routesData.js', 'w') as f:
    f.write(new_content)
