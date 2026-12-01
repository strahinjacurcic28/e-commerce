USE e_commerce;

INSERT INTO categories (id, name, slug, description)
VALUES
  (1, 'Outerwear', 'outerwear', 'Polished layers for cold mornings and late evenings.'),
  (2, 'Tops', 'tops', 'Sharp everyday staples with clean lines and premium fabrics.'),
  (3, 'Bottoms', 'bottoms', 'Tailored silhouettes built for comfort, structure, and movement.'),
  (4, 'Sneakers', 'sneakers', 'Modern leather and knit sneakers for daily wear.'),
  (5, 'Accessories', 'accessories', 'Small finishing touches that complete the look.')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  slug = VALUES(slug),
  description = VALUES(description);

INSERT INTO products (id, category_id, name, slug, description, base_price, sale_price, material, featured, is_active, rating, reviews_count)
VALUES
  (
    1,
    1,
    'The Studio Coat',
    'the-studio-coat',
    'A softly structured wool-blend coat designed for polished layering and all-day comfort.',
    149.00,
    129.00,
    'Wool blend',
    1,
    1,
    4.9,
    128
  ),
  (
    2,
    2,
    'Essential Knit Polo',
    'essential-knit-polo',
    'A refined knit polo with a relaxed cut, soft touch, and elevated finish for everyday styling.',
    94.00,
    79.00,
    'Cotton knit',
    1,
    1,
    4.8,
    94
  ),
  (
    3,
    3,
    'Tapered Wool Trousers',
    'tapered-wool-trousers',
    'Tailored wool trousers cut for clean lines, movement, and a refined everyday silhouette.',
    128.00,
    109.00,
    'Italian wool',
    1,
    1,
    4.7,
    111
  ),
  (
    4,
    4,
    'Velocity Runner',
    'velocity-runner',
    'Responsive cushioning and a streamlined profile make this the everyday sneaker for city movement.',
    178.00,
    149.00,
    'Leather and knit',
    1,
    1,
    4.9,
    215
  ),
  (
    5,
    5,
    'Minimal Leather Tote',
    'minimal-leather-tote',
    'A structured everyday tote crafted with supple leather and magnetic closure details.',
    148.00,
    NULL,
    'Full-grain leather',
    0,
    1,
    4.8,
    67
  ),
  (
    6,
    2,
    'Silk Overshirt',
    'silk-overshirt',
    'A lightweight overshirt in premium silk blend for layering with precision and ease.',
    118.00,
    99.00,
    'Silk blend',
    1,
    1,
    4.6,
    86
  )
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  name = VALUES(name),
  slug = VALUES(slug),
  description = VALUES(description),
  base_price = VALUES(base_price),
  sale_price = VALUES(sale_price),
  material = VALUES(material),
  featured = VALUES(featured),
  is_active = VALUES(is_active),
  rating = VALUES(rating),
  reviews_count = VALUES(reviews_count);

INSERT INTO product_images (id, product_id, url, is_primary)
VALUES
  (1, 1, 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80', 1),
  (2, 1, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80', 0),
  (3, 1, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 0),
  (4, 2, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80', 1),
  (5, 2, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', 0),
  (6, 2, 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80', 0),
  (7, 3, 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80', 1),
  (8, 3, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', 0),
  (9, 3, 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80', 0),
  (10, 4, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80', 1),
  (11, 4, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80', 0),
  (12, 4, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=80', 0),
  (13, 5, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80', 1),
  (14, 5, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80', 0),
  (15, 5, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', 0),
  (16, 6, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', 1),
  (17, 6, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80', 0),
  (18, 6, 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80', 0)
ON DUPLICATE KEY UPDATE
  product_id = VALUES(product_id),
  url = VALUES(url),
  is_primary = VALUES(is_primary);

INSERT INTO product_variants (id, product_id, size, color, sku, stock_quantity, price_override, is_active)
VALUES
  (1, 1, 'S', 'Ivory', 'COAT-S-IVORY', 8, NULL, 1),
  (2, 1, 'M', 'Ivory', 'COAT-M-IVORY', 6, NULL, 1),
  (3, 1, 'L', 'Ivory', 'COAT-L-IVORY', 5, NULL, 1),
  (4, 1, 'M', 'Charcoal', 'COAT-M-CHARCOAL', 7, NULL, 1),
  (5, 2, 'XS', 'Black', 'POLO-XS-BLACK', 10, NULL, 1),
  (6, 2, 'S', 'Black', 'POLO-S-BLACK', 12, NULL, 1),
  (7, 2, 'M', 'Black', 'POLO-M-BLACK', 15, NULL, 1),
  (8, 2, 'L', 'Black', 'POLO-L-BLACK', 9, NULL, 1),
  (9, 2, 'S', 'Sand', 'POLO-S-SAND', 11, NULL, 1),
  (10, 3, 'S', 'Stone', 'TROUSER-S-STONE', 8, NULL, 1),
  (11, 3, 'M', 'Stone', 'TROUSER-M-STONE', 10, NULL, 1),
  (12, 3, 'L', 'Stone', 'TROUSER-L-STONE', 7, NULL, 1),
  (13, 3, 'XL', 'Stone', 'TROUSER-XL-STONE', 5, NULL, 1),
  (14, 4, '36', 'White', 'RUNNER-36-WHITE', 6, NULL, 1),
  (15, 4, '37', 'White', 'RUNNER-37-WHITE', 7, NULL, 1),
  (16, 4, '38', 'White', 'RUNNER-38-WHITE', 9, NULL, 1),
  (17, 4, '39', 'White', 'RUNNER-39-WHITE', 8, NULL, 1),
  (18, 4, '40', 'White', 'RUNNER-40-WHITE', 6, NULL, 1),
  (19, 5, 'One Size', 'Taupe', 'TOTE-OS-TAUPE', 12, NULL, 1),
  (20, 6, 'S', 'Forest', 'OVERSHIRT-S-FOREST', 10, NULL, 1),
  (21, 6, 'M', 'Forest', 'OVERSHIRT-M-FOREST', 9, NULL, 1),
  (22, 6, 'L', 'Forest', 'OVERSHIRT-L-FOREST', 7, NULL, 1)
ON DUPLICATE KEY UPDATE
  product_id = VALUES(product_id),
  size = VALUES(size),
  color = VALUES(color),
  sku = VALUES(sku),
  stock_quantity = VALUES(stock_quantity),
  price_override = VALUES(price_override),
  is_active = VALUES(is_active);
