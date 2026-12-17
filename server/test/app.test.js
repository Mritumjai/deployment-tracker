const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const app = require('../src/app');

async function request(method, path, body) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  try {
    return await new Promise((resolve, reject) => {
      const req = http.request(
        { hostname: '127.0.0.1', port, method, path, headers: body ? { 'content-type': 'application/json' } : {} },
        (res) => {
          let data = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            resolve({
              status: res.statusCode,
              body: data ? JSON.parse(data) : null,
            });
          });
        }
      );
      req.on('error', reject);
      if (body) req.write(JSON.stringify(body));
      req.end();
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('health endpoint responds without a database connection', async () => {
  const response = await request('GET', '/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown routes return a not-found response', async () => {
  const response = await request('GET', '/api/unknown');
  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { message: 'Not found' });
});

test('invalid registration input is rejected before database access', async () => {
  const response = await request('POST', '/api/auth/register', {
    name: '',
    email: 'not-an-email',
    password: 'short',
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, 'Invalid request body');
  assert.equal(response.body.details.length, 3);
});

test('deployment endpoints require authentication', async () => {
  const response = await request('GET', '/api/deployments');
  assert.equal(response.status, 401);
  assert.deepEqual(response.body, { message: 'Authentication required' });
});
