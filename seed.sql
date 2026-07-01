INSERT INTO categories (name, slug, gender) VALUES
('T-Shirts', 't-shirts', 'unisex'),
('Hoodies', 'hoodies', 'unisex'),
('Shorts', 'shorts', 'unisex');

INSERT INTO products (
name,
description,
price,
original_price,
category,
gender,
images,
sizes,
colors,
in_stock,
stock_quantity,
featured,
best_seller
)
VALUES

(
'OH LA Oversized Tee Black',
'Premium oversized cotton t-shirt',
29.900,
39.900,
't-shirts',
'unisex',
ARRAY['/product-tshirt-1.png'],
ARRAY['S','M','L','XL'],
ARRAY['Black'],
true,
100,
true,
true
),

(
'OH LA Oversized Tee White',
'Premium oversized cotton t-shirt',
29.900,
39.900,
't-shirts',
'unisex',
ARRAY['/product-tshirt-2.png'],
ARRAY['S','M','L','XL'],
ARRAY['White'],
true,
100,
true,
false
),

(
'OH LA Hoodie Black',
'Heavyweight oversized hoodie',
49.900,
59.900,
'hoodies',
'unisex',
ARRAY['/product-hoodie-1.png'],
ARRAY['S','M','L','XL'],
ARRAY['Black'],
true,
50,
true,
true
),

(
'OH LA Hoodie Grey',
'Heavyweight oversized hoodie',
49.900,
59.900,
'hoodies',
'unisex',
ARRAY['/product-hoodie-2.png'],
ARRAY['S','M','L','XL'],
ARRAY['Grey'],
true,
50,
false,
true
),

(
'OH LA Shorts Black',
'Premium cotton shorts',
24.900,
29.900,
'shorts',
'unisex',
ARRAY['/product-shorts-1.png'],
ARRAY['S','M','L','XL'],
ARRAY['Black'],
true,
75,
false,
false
),

(
'OH LA Shorts Grey',
'Premium cotton shorts',
24.900,
29.900,
'shorts',
'unisex',
ARRAY['/product-shorts-2.png'],
ARRAY['S','M','L','XL'],
ARRAY['Grey'],
true,
75,
true,
false
);