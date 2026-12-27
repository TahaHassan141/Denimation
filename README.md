# Denimation store preview

A clickable preview of the Denimation online store, built from the Figma screens. It is not the live Shopify store: no order is placed, no payment is taken and nothing typed at checkout is saved or sent.

## Open it

There is no build step. Serve the folder with any static server, for example:

    python3 -m http.server 8000

Then open http://localhost:8000.

## What is where

- `index.html`: the page shell, the logo intro and the icons
- `css/site.css`: all styles. The light and dark colours are at the top and match the "Denimation" variables in Figma
- `js/data.js`: products, sizes, measurements, delivery fee and pair saving
- `js/app.js`: pages, bag, size finder, checkout and the light and dark switch
- `assets/img`: photos. `l-` files show in light mode and `d-` files in dark mode

## Light and dark

The first visit follows the visitor's device. The switch in the header overrides that and the choice is remembered.

## Still to be supplied or confirmed by the client

- Real product names, prices, sizes, measurements and photos. The current ones are samples and most photos are AI-generated.
- The two-pair saving (10%) and the Rs 250 cash on delivery fee
- Free delivery when paying online, tax-inclusive prices, exchange on hemmed pairs, and wash care
- Privacy, terms and shipping policies
- The logo

## Licences

- Instrument Sans: SIL Open Font License, see `assets/fonts/OFL.txt`
- Some icons: Phosphor Icons, MIT License, see `assets/PHOSPHOR-LICENSE.txt`
