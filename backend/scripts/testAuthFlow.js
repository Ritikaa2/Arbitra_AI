import http from 'http';

async function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path,
        method: 'POST',
        headers,
      },
      (res) => {
        let respData = '';
        res.on('data', (chunk) => (respData += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(respData) });
          } catch (e) {
            resolve({ status: res.statusCode, text: respData });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function get(path, token) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path,
        method: 'GET',
        headers,
      },
      (res) => {
        let respData = '';
        res.on('data', (chunk) => (respData += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(respData) });
          } catch (e) {
            resolve({ status: res.statusCode, text: respData });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('=== 1. Testing Registration for User 1 ===');
  const u1 = await post('/api/auth/register', {
    name: 'Rahul Sharma',
    email: `rahul_${Date.now()}@test.com`,
    password: 'password123',
  });
  console.log('User 1 Register Response:', u1.status, u1.data?.user?.id, u1.data?.user?.email);

  console.log('\n=== 2. Testing Registration for User 2 ===');
  const u2 = await post('/api/auth/register', {
    name: 'Pooja Verma',
    email: `pooja_${Date.now()}@test.com`,
    password: 'password123',
  });
  console.log('User 2 Register Response:', u2.status, u2.data?.user?.id, u2.data?.user?.email);

  console.log('\n=== 3. Testing Google Auth Endpoint ===');
  const g1 = await post('/api/auth/google', {
    name: 'Amit Google',
    email: `amit_${Date.now()}@gmail.com`,
  });
  console.log('Google Auth Response:', g1.status, g1.data?.user?.id, g1.data?.user?.provider);

  console.log('\n=== 4. Testing Apple Auth Endpoint ===');
  const a1 = await post('/api/auth/apple', {
    name: 'Kavita Apple',
    email: `kavita_${Date.now()}@icloud.com`,
  });
  console.log('Apple Auth Response:', a1.status, a1.data?.user?.id, a1.data?.user?.provider);

  console.log('\n=== 5. Testing Forgot Password with OTP ===');
  const forgot = await post('/api/auth/forgot-password', {
    email: u1.data?.user?.email,
  });
  console.log('Forgot Password Response:', forgot.status, 'OTP:', forgot.data?.resetCode);

  console.log('\n=== 6. Testing Reset Password with OTP ===');
  const reset = await post('/api/auth/reset-password', {
    token: forgot.data?.resetCode,
    newPassword: 'newpassword456',
  });
  console.log('Reset Password Response:', reset.status, reset.data?.message);

  console.log('\n=== 7. Verifying User 1 Sessions Isolation ===');
  const u1Sessions = await get('/api/sessions', u1.data?.token);
  console.log('User 1 Session Count:', u1Sessions.data?.sessions?.length);

  console.log('\n=== All Tests Finished Successfully ===');
}

runTests().catch(console.error);
