const http = require('http');

function request(method, path, body = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path,
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        if (token) options.headers['Authorization'] = `Bearer ${token}`;

        const req = http.request(options, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data || '{}') }));
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

(async () => {
    try {
        console.log('--- Review System Test ---');

        console.log('1. Fetch Books...');
        const booksRes = await request('GET', '/api/books');
        const book = booksRes.body[0];
        if (!book) throw new Error("No books found");
        console.log(`Found book: ${book.title}`);

        console.log('\n2. Register temporary reviewer...');
        const regRes = await request('POST', '/api/auth/register', {
            name: 'Test Reviewer', email: `testrev${Date.now()}@test.com`, password: 'password123', phone: '1234567890', role: 'buyer'
        });
        const token = regRes.body.token;
        if (!token) throw new Error("Failed to register");

        console.log('\n3. Post a Review...');
        const reviewPayload = {
            targetId: book.id,
            targetType: 'book',
            rating: 5,
            reviewText: 'Incredible read! Highly recommended.'
        };
        const revRes = await request('POST', '/api/reviews', reviewPayload, token);
        console.log('Post review status:', revRes.status);
        if (revRes.status !== 201) throw new Error("Failed to create review: " + JSON.stringify(revRes.body));

        console.log('\n4. Fetch Reviews for Book...');
        const getRes = await request('GET', `/api/reviews/book/${book.id}`);
        console.log(`Average Rating: ${getRes.body.averageRating}`);
        console.log(`Total Reviews: ${getRes.body.totalReviews}`);
        if (getRes.body.totalReviews === 0) throw new Error("No reviews fetched");

        console.log('\n✅ Ratings and Reviews tested successfully!');
    } catch (err) {
        console.error('❌ Test failed:', err.message);
    }
})();
