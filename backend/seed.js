const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.join(__dirname, 'data', 'books.json');
const usersPath = path.join(__dirname, 'data', 'users.json');

// Ensure data dir exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// 1. Get or create a mock seller
let users = [];
try {
    users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));
} catch (e) {
    users = [];
}

let seller = users.find(u => u.role === 'seller');
if (!seller) {
    seller = {
        id: uuidv4(),
        name: 'EcoBooks India',
        email: 'hello@ecobooks.in',
        phone: '9876543210',
        password: 'hashed_password_mock',
        role: 'seller',
        address: '123 Green Street, Bangalore',
        paymentDetails: 'upi@ecobooks',
        isApproved: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    users.push(seller);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    console.log('Created mock seller:', seller.name);
}

// Google Books API key
const API_KEY = "AIzaSyBa8OCT6Awyu4-CIWW0rvUASrMrQVnFxr8";

// ISBNs of popular books to fetch from Google Books API
const bookISBNs = [
    { isbn: "9780062316110", category: "Non-Fiction", condition: "Good", price: 349, format: "physical" },
    { isbn: "9781847941831", category: "Self-Help", condition: "Like New", price: 299, format: "physical" },
    { isbn: "9780132350884", category: "Technology", condition: "Good", price: 450, format: "physical" },
    { isbn: "9780441172719", category: "Fiction", condition: "Good", price: 250, format: "physical" },
    { isbn: "9780374275631", category: "Business", condition: "Like New", price: 399, format: "physical" },
    { isbn: "9780135957059", category: "Technology", condition: "Like New", price: 899, format: "physical" },
    { isbn: "9780590353427", category: "Fiction", condition: "Good", price: 199, format: "both" },
    { isbn: "9780134494166", category: "Technology", condition: "Like New", price: 650, format: "digital" },
    { isbn: "9780143127550", category: "Non-Fiction", condition: "Good", price: 349, format: "physical" },
    { isbn: "9780061120084", category: "Fiction", condition: "Like New", price: 280, format: "physical" },
    { isbn: "9780451524935", category: "Fiction", condition: "Acceptable", price: 150, format: "physical" },
    { isbn: "9780060935467", category: "Fiction", condition: "Good", price: 220, format: "physical" },
    { isbn: "9780743273565", category: "Fiction", condition: "Like New", price: 190, format: "physical" },
    { isbn: "9780671027032", category: "Self-Help", condition: "Good", price: 320, format: "physical" },
    { isbn: "9780307474278", category: "Fiction", condition: "Good", price: 280, format: "physical" },
    { isbn: "9780553380163", category: "Non-Fiction", condition: "Good", price: 420, format: "physical" },
    { isbn: "9780140449136", category: "Fiction", condition: "Acceptable", price: 180, format: "physical" },
    { isbn: "9780596517748", category: "Technology", condition: "Good", price: 550, format: "digital" },
    { isbn: "9780385333481", category: "Non-Fiction", condition: "Like New", price: 370, format: "physical" },
    { isbn: "9780141187761", category: "Fiction", condition: "Good", price: 160, format: "physical" },
];

// Also add two free public domain books
const publicDomainBooks = [
    {
        title: "Alice's Adventures in Wonderland",
        author: "Lewis Carroll",
        category: "Children",
        condition: "New",
        description: "Follow Alice down the rabbit hole into a world of wonder. This beloved classic is available for free digital reading.",
        price: 0,
        quantity: 999,
        format: "digital",
        isbn: "9781503222687",
        image: "https://books.google.com/books/content?id=Y7sOAAAAIAAJ&printsec=frontcover&img=1&zoom=1",
        file: "/uploads/books/dummy.pdf"
    },
    {
        title: "Frankenstein",
        author: "Mary Shelley",
        category: "Fiction",
        condition: "New",
        description: "The classic tale of Victor Frankenstein and his creation. Free to read in your browser.",
        price: 0,
        quantity: 999,
        format: "digital",
        isbn: "9780486282114",
        image: "https://books.google.com/books/content?id=BsGMDwAAQBAJ&printsec=frontcover&img=1&zoom=1",
        file: "/uploads/books/dummy.pdf"
    }
];

async function fetchBookFromGoogle(isbn) {
    try {
        const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&key=${API_KEY}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            const vol = data.items[0].volumeInfo;
            const googleId = data.items[0].id;
            return {
                title: vol.title || "Unknown Title",
                author: vol.authors ? vol.authors.join(", ") : "Unknown Author",
                description: vol.description || `A popular book (ISBN: ${isbn}).`,
                image: `https://books.google.com/books/content?id=${googleId}&printsec=frontcover&img=1&zoom=1`,
                isbn: isbn
            };
        }
        return null;
    } catch (err) {
        console.error(`  ⚠ Failed to fetch ISBN ${isbn}:`, err.message);
        return null;
    }
}

async function seedBooks() {
    console.log("\n📚 Fetching book data from Google Books API...\n");

    const books = [];

    for (const entry of bookISBNs) {
        const bookData = await fetchBookFromGoogle(entry.isbn);
        if (bookData) {
            books.push({
                ...bookData,
                category: entry.category,
                condition: entry.condition,
                price: entry.price,
                quantity: Math.floor(Math.random() * 5) + 1,
                format: entry.format,
            });
            console.log(`  ✅ ${bookData.title}`);
        } else {
            console.log(`  ❌ Skipped ISBN ${entry.isbn} (not found)`);
        }
    }

    // Add public domain books
    publicDomainBooks.forEach(b => {
        books.push(b);
        console.log(`  📖 ${b.title} (FREE)`);
    });

    const booksToInsert = books.map(b => ({
        id: uuidv4(),
        ...b,
        status: 'active',
        sellerId: seller.id,
        sellerName: seller.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }));

    fs.writeFileSync(dbPath, JSON.stringify(booksToInsert, null, 2));
    console.log(`\n✅ Successfully seeded ${booksToInsert.length} books with real Google Books covers!\n`);
}

seedBooks();
