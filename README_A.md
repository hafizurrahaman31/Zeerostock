# Assignment A: Inventory Search API + UI

## Search Logic Explanation
The search API filters the in-memory inventory array based on query parameters:
- `q`: Partial match on product name (case-insensitive)
- `category`: Exact match on category (case-insensitive)
- `minPrice` and `maxPrice`: Numeric filters on price
Filters are combined using logical AND. If no filters are provided, all items are returned.

## Performance Improvement for Large Datasets
For large datasets, implement indexing on product names and categories, or use a full-text search engine like Elasticsearch to handle partial matches efficiently.