# TimeBudget — Landing Page

Marketing landing page for **TimeBudget**, a web app that treats each day's time like a
bank account: auto-deduct fixed routines (sleep, commute, work), visualize the remaining
disposable time, and surface when you're about to over-commit.

This is a static site — plain HTML/CSS/JS, no build step.

## Local preview

```bash
npm run dev      # python3 -m http.server 5173
```

Then open http://127.0.0.1:5173

## Published version

The approved Focus V3 is the single maintained landing page. Its HTML, CSS,
JavaScript, and illustrations are copied unchanged from the approved V3 Site.
The illustration placeholders retain their hover/click design briefs.
Service entry buttons remain disabled until the service URL is provided.

Previous page versions remain available in Git history. The old `focus.html`
URL redirects to the homepage; `persona.html` has been retired.

## Structure

```
index.html        # approved Focus V3
focus.html        # redirect for previously shared links
src/styles.css    # all styles
src/main.js       # navigation, FAQ, comparison tabs, design briefs
public/assets/    # illustrations
docs/focus-visual-brief.zh-TW.md # illustration requirements in Chinese
```

## Deploy

Served by GitHub Pages from the `main` branch root.

Live site: https://sidhung.github.io/timebudget-landing/
