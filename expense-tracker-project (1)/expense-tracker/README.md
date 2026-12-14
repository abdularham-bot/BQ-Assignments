# PocketTrack — Expense Tracker

A responsive expense tracker built with plain HTML, CSS and JavaScript. No frameworks or libraries are used.

## Features
- Add income and expense entries with title, amount, category and date
- Summary cards for income, expenses and balance
- Delete and edit entries
- Filter by category and search by title
- Save entries and theme preference in browser `localStorage`
- Dark mode
- Simple expense-by-category bar chart
- Responsive layout for phones, tablets and desktops

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. Add a few sample entries to test the summary and chart.

No build step or package installation is required.

## How the app works
- `index.html` contains the page structure and form.
- `style.css` controls layout, colors, dark mode and responsive styling.
- `script.js` stores entries in an array, updates the summary and renders the list/chart.
- `localStorage` saves the entries as JSON so they remain after refresh in the same browser.

## Deploy on Netlify
1. Create a GitHub repository and upload `index.html`, `style.css`, `script.js`, and `README.md`.
2. Sign in to Netlify and choose **Add new site → Import an existing project**.
3. Connect GitHub and select this repository.
4. For a plain static site, leave the build command empty and set the publish directory to `/` (or the project root).
5. Deploy. Netlify will provide a public URL.

## Viva preparation
Be ready to explain:
- Why the form uses `event.preventDefault()`
- How `entries` stores the records
- How `filter()` and `reduce()` are used
- How `JSON.stringify()` and `JSON.parse()` work with localStorage
- How the edit function updates an existing record using its `id`
- How the chart bar width is calculated as a percentage of the largest category total

**Important:** localStorage is specific to a browser and device. It is not a shared online database.
