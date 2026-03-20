import { auth } from './backend/config/auth.config';

async function testHandler() {
  const req = new Request('http://localhost:3000/api/auth/phone-number/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber: '+919876543210' })
  });

  const res = await auth.handler(req);
  console.log('Status:', res.status);
  console.log('Body:', await res.text());
}

testHandler().catch(console.error);
