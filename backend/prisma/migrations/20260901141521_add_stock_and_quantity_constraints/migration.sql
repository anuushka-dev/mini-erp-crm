ALTER TABLE "products"
ADD CONSTRAINT "products_current_stock_nonnegative"
CHECK ("current_stock" >= 0);

ALTER TABLE "products"
ADD CONSTRAINT "products_minimum_stock_nonnegative"
CHECK ("minimum_stock" >= 0);

ALTER TABLE "products"
ADD CONSTRAINT "products_unit_price_nonnegative"
CHECK ("unit_price" >= 0);

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_quantity_positive"
CHECK ("quantity" > 0);

ALTER TABLE "challans"
ADD CONSTRAINT "challans_total_quantity_nonnegative"
CHECK ("total_quantity" >= 0);

ALTER TABLE "challan_items"
ADD CONSTRAINT "challan_items_quantity_positive"
CHECK ("quantity" > 0);

ALTER TABLE "challan_items"
ADD CONSTRAINT "challan_items_unit_price_snapshot_nonnegative"
CHECK ("unit_price_snapshot" >= 0);