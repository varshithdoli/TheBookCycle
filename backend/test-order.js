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
        console.log('--- Order System Test ---');

        console.log('1. Fetch Books...');
        const booksRes = await request('GET', '/api/books');
        const book = booksRes.body[0];
        if (!book) throw new Error("No books found");
        const initialQty = book.quantity;
        console.log(`Found book: ${book.title} (Qty: ${initialQty})`);

        console.log('\n2. Register temporary buyer...');
        const regRes = await request('POST', '/api/auth/register', {
            name: 'Test Buyer', email: `test${Date.now()}@test.com`, password: 'password123', phone: '1234567890', role: 'buyer'
        });
        const token = regRes.body.token;
        if (!token) throw new Error("Failed to register");

        console.log('\n3. Create Order...');
        const orderPayload = {
            items: [{ bookId: book.id, quantity: 1, title: book.title }],
            shippingAddress: { name: 'Test Buyer', phone: '1234567890', street: '123 Test St', city: 'Testville', pinCode: '123456' },
            paymentMethod: 'card'
        };
        const orderRes = await request('POST', '/api/orders', orderPayload, token);
        console.log('Create order status:', orderRes.status);
        const orderId = orderRes.body.orderId;
        if (!orderId) throw new Error("Failed to create order");

        console.log('\n4. Process Payment (simulated)...');
        console.log('Waiting 1.5s for mock gateway...');
        const payRes = await request('POST', `/api/orders/${orderId}/process-payment`, {
            paymentMethod: 'card', data: { cvv: '123' }
        }, token);
        console.log('Payment status:', payRes.status);
        if (payRes.body.order.paymentStatus !== 'completed') throw new Error("Payment did not complete");

        console.log('\n5. Verify Stock Deduction...');
        const bookCheckRes = await request('GET', `/api/books/${book.id}`);
        const newQty = bookCheckRes.body.quantity;
        console.log(`Stock changed from ${initialQty} to ${newQty}`);
        if (newQty !== initialQty - 1) throw new Error("Stock deduction failed");

        console.log('\n✅ Order Checkout Flow verified successfully!');
    } catch (err) {
        console.error('❌ Test failed:', err.message);
    }
})();
