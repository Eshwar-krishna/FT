# Finance Tracker

A browser-based personal finance transaction tracker built with HTML, CSS, and vanilla JavaScript.

## Features

- Add income and expense transactions
- Validate positive amounts and required fields
- Prevent expenses that exceed the current balance
- Persist transactions with `localStorage`
- Filter by type, category, and date range
- View total income, total expenses, and remaining balance
- Review expense totals by category

## Run

Open `index.html` in a browser.

## Tech Stack

- HTML
- CSS
- JavaScript
- `localStorage` for persistence

## Assumptions

- Currency is displayed in USD.
- Expenses are blocked when they would create a negative balance.
- Category breakdown is based on expense transactions because the brief asks for spending by category.
