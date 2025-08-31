const axios = require('axios');

async function checkSendGridActivity() {
  const apiKey = process.env.SENDGRID_API_KEY;
  const recipientEmail = process.env.EMAIL_USER || 'nnehacg@gmail.com';

  if (!apiKey) {
    console.log('❌ SENDGRID_API_KEY not set in environment variables');
    return;
  }

  console.log('Checking SendGrid activity for recipient:', recipientEmail);
  console.log('Using API key:', apiKey.substring(0, 10) + '...');

  try {
    // Check messages sent in the last hour
    const response = await axios.get('https://api.sendgrid.com/v3/messages', {
      params: {
        query: `to_email="${recipientEmail}"`,
        limit: 10
      },
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ SendGrid activity check successful');
    console.log('Messages found:', response.data.messages.length);
    
    if (response.data.messages.length > 0) {
      console.log('\nRecent messages:');
      response.data.messages.forEach((msg, index) => {
        console.log(`\nMessage ${index + 1}:`);
        console.log(`  From: ${msg.from_email}`);
        console.log(`  To: ${msg.to_email}`);
        console.log(`  Subject: ${msg.subject}`);
        console.log(`  Status: ${msg.status}`);
        console.log(`  Sent: ${new Date(msg.last_event_time).toLocaleString()}`);
        if (msg.events && msg.events.length > 0) {
          console.log(`  Last event: ${msg.events[0].event} - ${msg.events[0].response}`);
        }
      });
    } else {
      console.log('No messages found for this recipient in the last hour');
    }

  } catch (error) {
    console.log('❌ Error checking SendGrid activity');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

checkSendGridActivity();
