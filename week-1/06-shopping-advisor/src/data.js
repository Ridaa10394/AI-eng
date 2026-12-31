export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const normalize = (text) => text.toLowerCase().trim();

const ramInGB = (product) => (product.ram ? parseInt(product.ram, 10) : null);

const withAvailability = (product) => ({ ...product, inStock: product.stock > 0 });

export function findProducts(productName) {
  const query = normalize(productName);
  const matches = products.filter((p) => {
    const name = normalize(p.name);
    return name === query || name.includes(query) || query.includes(name);
  });

  if (matches.length === 0) {
    return {
      found: false,
      message: `No product matching "${productName}" exists in the store catalogue.`,
      catalogue: products.map((p) => p.name),
    };
  }
  return { found: true, products: matches.map(withAvailability) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const key = normalize(category);
  const matches = products.filter((p) => {
    if (normalize(p.category) !== key) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (minRamGB !== undefined) {
      const ram = ramInGB(p);
      if (ram === null || ram < minRamGB) return false;
    }
    return true;
  });

  if (matches.length === 0) {
    return {
      found: false,
      message: "No products match these filters.",
      categories: [...new Set(products.map((p) => p.category))],
    };
  }
  return { found: true, count: matches.length, products: matches.map(withAvailability) };
}

export function checkStock(productName) {
  const lookup = findProducts(productName);
  if (!lookup.found) return lookup;
  return {
    found: true,
    products: lookup.products.map((p) => ({
      name: p.name,
      stock: p.stock,
      available: p.stock > 0,
      status: p.stock > 0 ? `In stock (${p.stock} units)` : "Out of stock",
    })),
  };
}

export function calculateCartTotal(productNames, budget) {
  const items = [];
  const notFound = [];
  const outOfStock = [];

  for (const name of productNames) {
    const lookup = findProducts(name);
    if (!lookup.found) {
      notFound.push(name);
      continue;
    }
    const exact = lookup.products.find((p) => normalize(p.name) === normalize(name));
    if (!exact && lookup.products.length > 1) {
      notFound.push(`${name} (ambiguous: ${lookup.products.map((p) => p.name).join(", ")})`);
      continue;
    }
    const product = exact ?? lookup.products[0];
    items.push({ name: product.name, price: product.price });
    if (product.stock <= 0) outOfStock.push(product.name);
  }

  const total = items.reduce((sum, item) => sum + item.price, 0);
  const result = { items, total, currency: "INR", notFound, outOfStock };
  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.difference = Math.abs(budget - total);
    result.summary = total <= budget ? "under or equal to budget" : "over budget";
  }
  return result;
}
