# Drive Trail

A static car-care product showcase and Flipkart order-support site. GitHub Pages serves `main` from the repository root. There is no build step.

## Update the catalog

1. Upload product photos to `assets/images/products/`.
2. Edit `js/products.js`. Update the title, descriptions, INR price, category, features, specs and image paths. Keep the ID stable once a detail page is shared.
3. Set `sample` to `false` when the entry is accurate. Add the exact Flipkart product URL in `flipkartUrl` to enable the Buy on Flipkart button. Set `affiliate` to `true` when a referral disclosure applies.
4. Set `featured` to choose entries for the homepage preview.

The optional public business email and social links are configured in `js/site.js`. The contact form prepares an email draft on the visitor's device.
