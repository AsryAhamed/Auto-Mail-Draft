const API_URL = 'http://localhost:4000';

export async function sendEmail(html) {
  try {
    const response = await fetch(`${API_URL}/create-mail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ html }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error('Failed to connect to backend server. Make sure it is running on port 4000.');
  }
}