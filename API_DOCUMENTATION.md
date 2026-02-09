# PrimeStore Theme - API Documentation

## Overview
PrimeStore is a modern e-commerce theme built with Tailwind CSS. This document outlines all API endpoints used across the theme pages.

**Base URL:** `https://website-builder.vyqdapos.com`  
**Store ID:** `3844f946-a2a8-4633-a026-ac80ce4c01a9`

---

## Table of Contents
1. [Store Information API](#1-store-information-api)
2. [Categories API](#2-categories-api)
3. [Brands API](#3-brands-api)
4. [Products API](#4-products-api)
5. [Product Search API](#5-product-search-api)

---

## 1. Store Information API

### Endpoint
```
GET /api/store/info/{store_id}
```

### Used In
- All pages (header & footer)

### Response
```json
{
  "success": true,
  "store": {
    "store_id": "3844f946-a2a8-4633-a026-ac80ce4c01a9",
    "store_name": "PrimeStore",
    "logo": "https://example.com/logo.png",
    "description": "Your premier destination for high-end electronics",
    "currency": "$",
    "facebook_url": "https://facebook.com/store",
    "instagram_url": "https://instagram.com/store",
    "twitter_url": "https://twitter.com/store",
    "linkedin_url": "https://linkedin.com/store",
    "youtube_url": "https://youtube.com/store",
    "pinterest_url": "https://pinterest.com/store"
  }
}
```

### Implementation
- **Header:** Dynamic logo and store name
- **Footer:** Logo, store name, description, social links, copyright year

---

## 2. Categories API

### 2.1 Category Tree (Nested)

#### Endpoint
```
GET /api/vstore/usedcategoriestree/{store_id}
```

#### Used In
- Header navigation dropdown (all pages)

#### Response
```json
{
  "success": true,
  "categories": [
    {
      "unique_id": "cat-001",
      "category_name": "Electronics",
      "children": [
        {
          "unique_id": "cat-001-1",
          "category_name": "Laptops",
          "children": []
        },
        {
          "unique_id": "cat-001-2",
          "category_name": "Smartphones",
          "children": []
        }
      ]
    }
  ]
}
```

#### Implementation
- Nested dropdown with expand/collapse
- Click on parent: toggle children
- Click on leaf: navigate to shop.html?cat_id={unique_id}

### 2.2 Flat Categories

#### Endpoint
```
GET /api/vstore/usedcategories/{store_id}
```

#### Used In
- home.html (categories section)
- shop.html (filter sidebar)

#### Response
```json
{
  "success": true,
  "categories": [
    {
      "category_unique_id": "cat-001",
      "category_name": "Electronics",
      "categories_image": "https://example.com/category.jpg"
    }
  ]
}
```

#### Implementation
- **Home:** Display as category cards with images
- **Shop:** Display as filter checkboxes

---

## 3. Brands API

### Endpoint
```
GET /api/vstore/usedbrand/{store_id}
```

### Used In
- Header navigation dropdown (all pages)
- home.html (brands section)
- shop.html (filter sidebar)

### Response
```json
{
  "success": true,
  "brands": [
    {
      "brand_unique_id": "brand-001",
      "brand_name": "Apple"
    },
    {
      "brand_unique_id": "brand-002",
      "brand_name": "Samsung"
    }
  ]
}
```

### Implementation
- **Header:** Dropdown list linking to shop.html?brand_id={brand_unique_id}
- **Home:** Display as text links
- **Shop:** Display as filter checkboxes

---

## 4. Products API

### Endpoint
```
GET /api/product/{store_id}
```

### Query Parameters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| page | integer | Page number | `page=1` |
| perPage | integer | Items per page | `perPage=12` |
| cat_id | string | Filter by category (comma-separated) | `cat_id=cat-001,cat-002` |
| brand_id | string | Filter by brand (comma-separated) | `brand_id=brand-001` |
| max_price | number | Maximum price filter | `max_price=1000` |
| sort_by | string | Sort field (price, created_at) | `sort_by=price` |
| sort_order | string | Sort order (asc, desc) | `sort_order=asc` |

### Used In
- home.html (featured products)
- shop.html (product grid with filters)

### Response
```json
{
  "success": true,
  "products": [
    {
      "unique_id": "prod-001",
      "product_name": "iPhone 15 Pro",
      "category_name": "Smartphones",
      "min_price": "999.00",
      "original_price": "1099.00",
      "discount_percent": 10,
      "image_url": "https://example.com/product.jpg",
      "image_array": [
        "https://example.com/product1.jpg",
        "https://example.com/product2.jpg"
      ],
      "rating": "4.8"
    }
  ],
  "pagination": {
    "total": 48,
    "page": 1,
    "perPage": 12,
    "totalPages": 4
  }
}
```

### Implementation
- **Home:** Display 8 featured products (perPage=8, sort_by=visual_search)
- **Shop:** Display 12 products with pagination, filters, and sorting

---

## 5. Product Search API

### Endpoint
```
GET /api/product/{store_id}?search={query}
```

### Query Parameters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| search | string | Search query | `search=iphone` |
| perPage | integer | Items per page | `perPage=10` |

### Used In
- Search overlay (all pages)

### Response
```json
{
  "success": true,
  "products": [
    {
      "unique_id": "prod-001",
      "product_name": "iPhone 15 Pro",
      "category_name": "Smartphones",
      "min_price": "999.00",
      "original_price": "1099.00",
      "image_url": "https://example.com/product.jpg",
      "image_array": ["https://example.com/product1.jpg"]
    }
  ]
}
```

### Implementation
- Search overlay with live results
- Display top 5 results
- Debounced search (300ms delay)

---

## Page-wise API Usage

### home.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Flat Categories** - Categories section
5. **Brands** - Brands section
6. **Products** - Featured products (perPage=8)
7. **Product Search** - Search overlay

### shop.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Flat Categories** - Filter sidebar
5. **Brands** - Filter sidebar
6. **Products** - Product grid with filters (perPage=12, pagination)
7. **Product Search** - Search overlay

### cart.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Product Search** - Search overlay

### product-details.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Product Search** - Search overlay
5. **Product Details** - Single product (TBD)

### categories.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Flat Categories** - Category grid
5. **Product Search** - Search overlay

### deals.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Products** - Deals/discounted products
5. **Product Search** - Search overlay

### support.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown
4. **Product Search** - Search overlay

### login.html
1. **Store Info** - Header/Footer
2. **Category Tree** - Header dropdown
3. **Brands** - Header dropdown

---

## Common Features Across All Pages

### Header
- Dynamic logo and store name
- Navigation with category dropdown (tree structure)
- Brands dropdown
- Search button (opens overlay)
- Cart icon with count badge
- Mobile menu

### Footer
- Dynamic logo and store name
- Store description
- Social media links (Facebook, Instagram, Twitter, LinkedIn, YouTube, Pinterest)
- Quick links (Shop, Support, Company)
- Copyright with year and store name
- "Powered by VYQDA"

### Search Overlay
- Full-screen search with live results
- Debounced search (300ms)
- Display top 5 results
- Product image, name, category, price
- ESC key to close

---

## Filter & Sort Logic (shop.html)

### Filters
1. **Categories** - Checkbox filters (multiple selection)
2. **Brands** - Checkbox filters (multiple selection)
3. **Price Range** - Slider (0 to 2000)

### Sort Options
1. **Popularity** - Default (no sort parameter)
2. **Newest** - sort_by=created_at&sort_order=desc
3. **Price: Low to High** - sort_by=price&sort_order=asc
4. **Price: High to Low** - sort_by=price&sort_order=desc

### Pagination
- 12 products per page
- Dynamic pagination buttons
- Previous/Next buttons
- Page numbers with ellipsis
- Scroll to top on page change

---

## Error Handling

All API calls include try-catch blocks with:
- Loading states (spinners)
- Error messages
- Fallback content
- Console error logging

---

## Notes

1. All API calls use `async/await` pattern
2. Store ID is hardcoded in `getSID()` function
3. Currency symbol is dynamic from store info
4. All images have fallback URLs
5. Cart data is stored in localStorage
6. Mobile-responsive design with Tailwind CSS
7. Smooth animations and transitions
8. AOS (Animate On Scroll) library used on home page

---

## File Structure

```
PrimeStore/
├── home.html
├── shop.html
├── cart.html
├── product-details.html
├── categories.html
├── deals.html
├── support.html
├── login.html
├── js/
│   ├── home.js
│   ├── shop.js
│   ├── cart.js
│   ├── product-details.js
│   ├── categories.js
│   ├── deals.js
│   ├── support.js
│   ├── login.js
│   └── common.js (optional)
└── API_DOCUMENTATION.md
```

---

**Last Updated:** 2024  
**Theme Version:** 1.0  
**Compatible with:** VYQDA Website Builder API
