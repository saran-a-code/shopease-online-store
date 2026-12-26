# 🛍️ ShopEase: Online Store

A modern e-commerce storefront with a fully working shopping cart. It shows the core features every online shop needs: product browsing, search, filtering, a cart and checkout.

**Live demo:** https://saran-a-code.github.io/shopease-online-store/

## Features

- Product grid rendered from JavaScript data
- Live search (debounced, so typing stays fast)
- Category filters and sorting (price low to high, high to low, top rated)
- Product quick-view popup with a quantity selector
- Slide-out cart drawer: change quantities, remove items, live totals
- Cart is saved in `localStorage`, so it survives a page refresh
- Free-shipping progress bar ("Add $15.50 more for free shipping")
- Checkout form with validation and an order confirmation screen (demo: no payment is taken)
- Sale badges with automatic discount percentage
- Toast notifications, keyboard support (Esc closes popups), fully responsive

## Built with

- HTML5, CSS3 (Grid, Flexbox, animations)
- Vanilla JavaScript (state management, event delegation, localStorage)

## How to run

Open `index.html` in any browser. Nothing needs to be installed.

## Ideas to extend

- Load products from an API (for example [Fake Store API](https://fakestoreapi.com))
- Add real payments with Stripe or Razorpay
- Add a wishlist and product reviews
