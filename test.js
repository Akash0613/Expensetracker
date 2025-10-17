import handler from './api/sendOtp.js';

// Mock environment variables for testing
process.env.NODE_ENV = 'development'; // Set to 'production' to test Twilio

// Test cases
const testCases = [
  {
    name: 'Valid phone number',
    req: { method: 'POST', body: { phone: '1234567890' } },
    expected: { success: true, hasOtp: true } // OTP should be 6 digits
  },
  {
    name: 'Invalid phone - too short',
    req: { method: 'POST', body: { phone: '123456789' } },
    expected: { success: false, message: 'Invalid phone number' }
  },
  {
    name: 'Invalid phone - too long',
    req: { method: 'POST', body: { phone: '12345678901' } },
    expected: { success: false, message: 'Invalid phone number' }
  },
  {
    name: 'Invalid phone - non-numeric',
    req: { method: 'POST', body: { phone: '123456789a' } },
    expected: { success: false, message: 'Invalid phone number' }
  },
  {
    name: 'Missing phone',
    req: { method: 'POST', body: {} },
    expected: { success: false, message: 'Invalid phone number' }
  },
  {
    name: 'Wrong method',
    req: { method: 'GET', body: { phone: '1234567890' } },
    expected: { success: false, message: 'Method not allowed' }
  }
];

async function runTests() {
  for (const testCase of testCases) {
    console.log(`Running test: ${testCase.name}`);

    let responseData;
    const res = {
      status: (code) => res,
      json: (data) => { responseData = data; },
      setHeader: () => {}
    };

    await handler(testCase.req, res);

    console.log('Response:', responseData);

    if (testCase.expected.success) {
      if (responseData && responseData.success && responseData.otp && responseData.otp.length === 6) {
        console.log('✓ Passed');
      } else {
        console.log('✗ Failed: Expected success with 6-digit OTP');
      }
    } else {
      if (responseData && responseData.success === false && responseData.message === testCase.expected.message) {
        console.log('✓ Passed');
      } else {
        console.log('✗ Failed: Expected', testCase.expected);
      }
    }
    console.log('---');
  }
}

runTests();
