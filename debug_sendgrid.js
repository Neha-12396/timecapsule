// Debug script to check SendGrid API key validation
console.log('Debugging SendGrid API key validation...');

// Check environment variables
console.log('SENDGRID_API_KEY environment variable:', process.env.SENDGRID_API_KEY);
console.log('Type of SENDGRID_API_KEY:', typeof process.env.SENDGRID_API_KEY);
console.log('API key starts with SG.:', process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY.startsWith('SG.'));
console.log('API key length:', process.env.SENDGRID_API_KEY ? process.env.SENDGRID_API_KEY.length : 'undefined');

// Test the isSendGridConfigured function
function isSendGridConfigured() {
    const result = process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY.startsWith('SG.');
    console.log('isSendGridConfigured result:', result);
    return result;
}

isSendGridConfigured();
