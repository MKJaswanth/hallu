document.addEventListener('DOMContentLoaded', () => {
  const promptInput = document.getElementById('prompt');
  const verifyBtn = document.getElementById('verifyBtn');
  const resultDiv = document.getElementById('result');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const textDisplay = document.getElementById('textDisplay');
  const loadingDiv = document.getElementById('loading');
  const toggleSettings = document.getElementById('toggleSettings');
  const settingsPanel = document.getElementById('settingsPanel');
  const providerSelect = document.getElementById('provider');
  const modelInput = document.getElementById('model');
  const apiKeyInput = document.getElementById('apiKey');
  const apiKeyGroup = document.getElementById('apiKeyGroup');

  // Load saved settings
  chrome.storage.sync.get(['provider', 'model', 'apiKey'], (items) => {
    if (items.provider) providerSelect.value = items.provider;
    if (items.model) modelInput.value = items.model;
    if (items.apiKey) apiKeyInput.value = items.apiKey;
    updateFormVisibility();
  });

  // Auto-fill selected text
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    chrome.scripting.executeScript({
      target: {tabId: tabs[0].id},
      func: () => window.getSelection().toString()
    }, (results) => {
      if (results && results[0] && results[0].result) {
        promptInput.value = results[0].result;
      }
    });
  });

  // Settings UI logic
  toggleSettings.addEventListener('click', () => {
    settingsPanel.classList.toggle('visible');
  });

  providerSelect.addEventListener('change', updateFormVisibility);

  function updateFormVisibility() {
    const provider = providerSelect.value;
    if (provider === 'ollama') {
      apiKeyGroup.style.display = 'none';
      if (!modelInput.value) modelInput.value = 'medllama2';
    } else {
      apiKeyGroup.style.display = 'block';
      if (provider === 'google' && modelInput.value === 'medllama2') modelInput.value = 'gemini-1.5-flash';
    }
  }

  // Save settings on change
  function saveSettings() {
    chrome.storage.sync.set({
      provider: providerSelect.value,
      model: modelInput.value,
      apiKey: apiKeyInput.value
    });
  }

  [providerSelect, modelInput, apiKeyInput].forEach(el => el.addEventListener('change', saveSettings));

  // Verify Action
  verifyBtn.addEventListener('click', async () => {
    const text = promptInput.value.trim();
    if (!text) return;

    verifyBtn.disabled = true;
    loadingDiv.classList.add('visible');
    resultDiv.classList.remove('visible');

    try {
      // Call Localhost API
      const response = await fetch('http://localhost:3000/api/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          method: 'black-box', // Default method
          config: {
            provider: providerSelect.value,
            model: modelInput.value,
            apiKey: apiKeyInput.value || '',
            temperature: 0.7,
            sampleCount: 3,
            method: 'black-box'
          }
        })
      });

      if (!response.ok) throw new Error('API Error');
      const data = await response.json();

      // Show Results
      const score = data.score;
      scoreDisplay.textContent = `${score}%`;
      scoreDisplay.className = 'score ' + (score > 80 ? 'high-score' : score > 50 ? 'med-score' : 'low-score');
      
      textDisplay.textContent = data.text || "Analysis complete.";
      resultDiv.classList.add('visible');

    } catch (err) {
      alert('Error connecting to Hallucination Guard. Is the local server running at http://localhost:3000?');
      console.error(err);
    } finally {
      verifyBtn.disabled = false;
      loadingDiv.classList.remove('visible');
    }
  });
});
