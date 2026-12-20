# Warrantly

A small personal warranty organizer. Add a product you bought, and
Warrantly works out when its warranty ends and how many days are left.

This project is being built step by step. Day 1 was the app setup and
the home screen. Day 2 adds the add-product form with validation, and
saved products are listed on the home screen. Day 3 calculates the
warranty expiry date and the days remaining, including leap years and
short months (31 January plus 1 month ends on the last day of February).
Day 4 adds a status on each product card: Active, Expiring soon
(30 days or less left) or Expired. Day 5 adds edit and delete, with a
confirm step before a product is deleted. Day 6 adds search by
product name, with a clear button and a message when nothing matches.
Day 7 puts the app on two screens, Your products and Add a product,
with an empty state that leads to the form and a clear message if
saved products cannot be read or saved in the browser. Day 8 checks
the layout on phone screens. Day 9 adds date tests in
`app/warranty-tests.mjs` (run `node warranty-tests.mjs` inside
`app`): leap years, 12, 24 and 36 month warranties, and the
Active, Expiring soon and Expired boundaries.

## What it will do

- Add a product with its name, brand, purchase date and warranty duration
- Calculates the warranty expiry date automatically
- Shows the remaining days and a status: Active, Expiring Soon or Expired
- Edit or delete a product
- Search products by name

Your data is saved only in your browser (LocalStorage). There is no
account and no server.

## Run it locally

```bash
cd app
npm install
npm run dev
```

## Build

```bash
cd app
npm run build
```

Built with React, Vite, TypeScript and Tailwind CSS.
