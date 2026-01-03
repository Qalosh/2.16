let products = [
    { id: 1, name: "Ноутбук Dell", description: "Потужний ноутбук", price: 45000, category: "electronics", inStock: true, quantity: 15, createdBy: 1, createdAt: "2024-01-05T09:00:00Z" },
    { id: 2, name: "Футболка", description: "Бавовна", price: 800, category: "clothing", inStock: true, quantity: 50, createdBy: 1, createdAt: "2024-01-07T11:45:00Z" }
];

const productModel = {
    getAll: (filters = {}) => {
        let filtered = [...products];
        if (filters.category) filtered = filtered.filter(p => p.category === filters.category);
        if (filters.search) {
            const term = filters.search.toLowerCase();
            filtered = filtered.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
        }
        return { products: filtered, total: filtered.length };
    },
    findById: (id) => products.find(p => p.id === parseInt(id)),
    create: (data) => {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        const newProduct = { id: newId, ...data, createdAt: new Date().toISOString() };
        products.push(newProduct);
        return newProduct;
    },
    update: (id, data) => {
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index === -1) return null;
        products[index] = { ...products[index], ...data };
        return products[index];
    },
    delete: (id) => {
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index === -1) return false;
        products.splice(index, 1);
        return true;
    },
    getByUser: (userId) => products.filter(p => p.createdBy === parseInt(userId))
};

module.exports = productModel;