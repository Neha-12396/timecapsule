const axios = require('axios');

async function listVerifiedSenders() {
  const apiKey = process.env.SENDGRID_API_KEY;

  if (!apiKey) {
    console.log('❌ SENDGRID_API_KEY not set in environment variables');
    return [];
  }

  console.log('Listing all verified senders in SendGrid account...');
  
  try {
    const response = await axios.get('https://api.sendgrid.com/v3/verified_senders', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    const verifiedSenders = response.data.results || [];
    
    console.log(`Found ${verifiedSenders.length} verified senders:`);
    verifiedSenders.forEach((sender, index) => {
      console.log(`${index + 1}. ${sender.email} (${sender.nickname || 'No nickname'})`);
    });
    
    return verifiedSenders;
  } catch (error) {
    console.log('❌ Error listing verified senders');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error message:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
    return [];
  }
}

listVerifiedSenders();
