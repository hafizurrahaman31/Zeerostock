# Assignment B: Inventory Database + APIs

## Database Schema Explanation
- **Suppliers** table: Stores supplier information with id (primary key), name, and city.
- **Inventory** table: Stores inventory items with id (primary key), supplier_id (foreign key to suppliers), product_name, quantity, and price.
Relationship: One-to-many from suppliers to inventory items.

## Why SQL (SQLite)
Chose SQL for its relational structure, ACID compliance, and ability to enforce constraints like foreign keys and checks on quantity and price.

## Indexing or Optimization Suggestion
Add an index on supplier_id in the inventory table to speed up joins and queries filtering by supplier.