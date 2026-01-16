// --- Configuration ---
// IMPORTANT: You must replace "YOUR_API_KEY" with your actual Google AI API key.
const API_KEY = "YOUR_API_KEY";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${API_KEY}`;

// --- DOM Elements ---
const promptInput = document.getElementById("prompt");
const sendButton = document.getElementById("send");
const resultDiv = document.getElementById("result");

// --- Event Listener ---
sendButton.addEventListener("click", callGeminiAPI);
promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault(); // Prevent new line on Enter
    callGeminiAPI();
  }
});


/**
 * Calls the Gemini API with the user's prompt and displays the result.
 */
async function callGeminiAPI() {
  const prompt = promptInput.value;
  if (!prompt) {
    resultDiv.textContent = "Please enter a prompt.";
    return;
  }

  // Check if the API key is still the placeholder
  if (API_KEY === "YOUR_API_KEY") {
    resultDiv.innerHTML = "<strong>Error:</strong> Please replace 'YOUR_API_KEY' in main.js with your actual Google AI API key.";
    return;
  }

  // Show loading state
  resultDiv.textContent = "Generating...";
  sendButton.disabled = true;
  promptInput.value = "";

  try {
    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    };

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error ? errorData.error.message : "An unknown API error occurred.");
    }

    const data = await response.json();
    
    // Extract the text from the response
    const candidate = data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text;

    if (text) {
      resultDiv.textContent = text;
    } else {
      resultDiv.textContent = "Sorry, I couldn't get a response. Please try again.";
      console.error("Unexpected API response structure:", data);
    }

  } catch (error) {
    resultDiv.innerHTML = `<strong>Error:</strong> ${error.message}`;
    console.error("API Call Error:", error);
  } finally {
    // Re-enable the button
    sendButton.disabled = false;
  }
}