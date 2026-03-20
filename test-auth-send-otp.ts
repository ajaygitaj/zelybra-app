import { auth } from './backend/config/auth.config';

async function testSendOTP() {
  try {
    const res = await fetch('http://localhost:3004/api/auth/phone-number/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: '+911234567890' })
    });
    console.log('Status:', res.status);
    console.log('Text:', await res.text());
  } catch (error: any) {
    console.error('CRASH:', error);
  }
}

testSendOTP();
