// src/data/users.js
const users = [
    {
        id: 1,
        username: "admin",
        email: "admin@example.com",
        password: "admin123", 
        role: "admin",
        createdAt: "2024-01-01T10:00:00Z"
    },
    {
        id: 2,
        username: "user1",
        email: "user1@example.com",
        password: "password123",
        role: "user",
        createdAt: "2024-01-02T11:30:00Z"
    }
];

const tokens = {};

const userModel = {
    getAll: () => users.map(({ password, ...user }) => user),
    findById: (id) => {
        const user = users.find(u => u.id === parseInt(id));
        if (!user) return null;
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    },
    findByEmail: (email) => users.find(u => u.email === email),
    create: (userData) => {
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        const newUser = { id: newId, ...userData, role: "user", createdAt: new Date().toISOString() };
        users.push(newUser);
        const { password, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    },
    checkPassword: (user, password) => user.password === password,
    saveToken: (userId, token) => { tokens[userId] = token; },
    verifyToken: (token) => {
        const userId = Object.keys(tokens).find(key => tokens[key] === token);
        return userId ? userModel.findById(userId) : null;
    }
};

module.exports = userModel;