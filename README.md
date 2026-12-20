# Loria Glamor

Built with Next.js (React on Node.js), Tailwind CSS and GSAP.

## Run it
Double-click **start.cmd**. It installs what it needs the first time, builds the site and opens http://localhost:3000.
While editing code, `npm run dev` reloads changes instantly.

## Everyday changes
| To change | Edit |
| --- | --- |
| Prices, placeholder flag, which pieces show | `prices.csv` (save, then refresh the page) |
| Currency, cards, mobile money networks | `lib/settings.js` (then restart) |
| Names, descriptions, colours, categories, collections, looks | `lib/catalog.js` |
| Photos | `public/products` (cut-outs in `public/products/cut`) |

## Where things are
- `app/` pages: home, shop, product, collections, lookbook, ordering, checkout
- `components/` the parts they are built from. The hanging rail is `components/Rail.jsx`
- `app/globals.css` colours, fonts and type sizes for Tailwind

## Orders
Every order placed on the site is added to **orders.csv** in this folder (open it in Excel), and a line appears in the start.cmd window.
This works while the site runs on this computer. Hosting it online needs somewhere else to send orders, such as email or a database.

**Card payments:** the card a customer types appears on the card picture at checkout, but the details never leave their browser. The order only records the card type and last four digits (e.g. "Card: Visa •••• 4242"). You then send them a secure payment link from your payment provider. The site takes no money itself. To change which cards you accept, edit `cardBrands` in `lib/settings.js`.

## Online (Netlify)
The site deploys from GitHub to Netlify. On Netlify, orders are kept in Netlify Blobs instead of orders.csv.
See them at **/orders** on the live site, with the password set as `ORDERS_PASSWORD` in Netlify (Site configuration, Environment variables).
Changing prices online: edit prices.csv, commit and push; Netlify rebuilds in a minute or two.
