---
title: "Web Development"
date: 2024-01-01T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Web development quick guide: where to look things up for HTML, CSS, JavaScript, frontend and backend."
categories: ["platforms"]
tags: ["web", "frontend", "backend", "javascript", "css"]
aliases: ["/links/web-development/", "/references/web-development/", "/trove/web-development/"]
---

## Overview

Essential web development resources, frameworks, and tools for modern web development.

## Quick Links

### Documentation
- **MDN Web Docs**: [Mozilla Developer Network](https://developer.mozilla.org)
- **Can I Use**: [Browser compatibility](https://caniuse.com)
- **W3C Standards**: [Web standards](https://www.w3.org/standards/)
- **Web.dev**: [Google web guidance](https://web.dev)

### Frontend Frameworks
- **React**: [Component library](https://react.dev)
- **Vue.js**: [Progressive framework](https://vuejs.org)
- **Angular**: [Full framework](https://angular.dev/)
- **Svelte**: [Compile-time framework](https://svelte.dev)

### CSS Resources
- **Tailwind CSS**: [Utility-first CSS](https://tailwindcss.com)
- **CSS Grid**: [Layout system](https://css-tricks.com/snippets/css/complete-guide-grid/)
- **Flexbox**: [Flexible layouts](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)

### Code Snippets

```javascript
// Modern fetch with async/await
async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Fetch error:', error);
        throw error;
    }
}
```

```css
/* Modern CSS Grid Layout */
.grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
    padding: 1rem;
}

/* Responsive design with container queries: the parent must be a container */
.card-wrapper {
    container-type: inline-size;
}

@container (min-width: 400px) {
    .card {
        display: flex;
        flex-direction: row;
    }
}
```

### Tools & Resources
- **Vite**: [Fast build tool](https://vite.dev/)
- **Webpack**: [Module bundler](https://webpack.js.org)
- **ESLint**: [Code linting](https://eslint.org)
- **Prettier**: [Code formatting](https://prettier.io)

## Quick Reference Pages

- [HTTP Status Codes](/tools/http-status-codes/) - what each code means and which to choose
- [MIME Types](/tools/mime-types/) - the `Content-Type` for a file extension
- [Port Numbers](/tools/port-numbers/) - what usually listens where
- [Regex](/tools/regex/) - patterns, groups and lookarounds

## Key Points

- Use semantic HTML for accessibility
- Implement responsive design with mobile-first approach
- Optimize for Core Web Vitals
- Use modern JavaScript features (ES6+)
- Follow progressive enhancement principles

## See Also

- [Programming references](/programming/)
- [Developer tools](/tools/)