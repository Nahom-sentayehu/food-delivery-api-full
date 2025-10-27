const request = require('supertest');
const app = require('../src/app');

describe('Order Endpoints', () => {
  it('should allow a customer to place an order', async () => {
    const token = 'paste_customer_jwt_here';
    const res = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        restaurant_id: 1,
        items: [{ menu_item_id: 1, quantity: 2 }]
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('id');
  });
});
