// Application Controller & State
const state = {
  activeTopic: '',
  topicSummary: '',
  topicFullText: '',
  topicConcepts: [],
  theme: 'dark', // 'dark' or 'light'
  apiKey: '',
  selectedModel: 'gemini-1.5-flash',
  chatHistory: [],
  canvasInstance: null,
  simAnimationId: null,
  simType: 'generic'
};

// DOM Elements
const DOM = {
  body: document.body,
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  apiConfigBtn: document.getElementById('api-config-btn'),
  apiModal: document.getElementById('api-modal'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  apiKeyInput: document.getElementById('api-key-input'),
  apiModelSelect: document.getElementById('api-model-select'),
  saveApiBtn: document.getElementById('save-api-btn'),
  clearApiBtn: document.getElementById('clear-api-btn'),
  searchForm: document.getElementById('search-form'),
  searchInput: document.getElementById('search-input'),
  trendTags: document.querySelectorAll('.trend-tag'),
  dashboard: document.getElementById('dashboard'),
  emptyState: document.getElementById('dashboard-empty-state'),
  loadingState: document.getElementById('dashboard-loading-state'),
  loadingStatusText: document.getElementById('loading-status-text'),
  workspace: document.getElementById('workspace'),
  
  // Theory
  theoryTitle: document.getElementById('theory-title'),
  theoryCategory: document.getElementById('theory-category'),
  theoryTagline: document.getElementById('theory-tagline'),
  theoryOverview: document.getElementById('theory-overview'),
  theoryConcepts: document.getElementById('theory-concepts'),
  theoryDeepDive: document.getElementById('theory-deep-dive'),
  sourcesContainer: document.getElementById('source-links-container'),
  
  // Visual Media
  tabButtons: document.querySelectorAll('.tab-btn'),
  tabContents: document.querySelectorAll('.tab-content'),
  topicImage: document.getElementById('topic-image'),
  topicImageCaption: document.getElementById('topic-image-caption'),
  topicVideo: document.getElementById('topic-video'),
  topicVideoCaption: document.getElementById('topic-video-caption'),
  canvas: document.getElementById('interactive-canvas'),
  simStatus: document.getElementById('sim-status'),
  simResetBtn: document.getElementById('sim-reset-btn'),
  
  // Chat
  botStatus: document.getElementById('bot-status'),
  clearChatBtn: document.getElementById('clear-chat-btn'),
  chatMessages: document.getElementById('chat-messages'),
  chatForm: document.getElementById('chat-form'),
  chatInput: document.getElementById('chat-input'),
  chatTyping: document.getElementById('chat-typing'),
  chatWelcomePane: document.getElementById('chat-welcome-pane'),
  quickPromptBtns: document.querySelectorAll('.quick-prompt-btn')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAPIConfig();
  registerEventListeners();
  initTrendingTopics();
});

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme) {
    state.theme = savedTheme;
  } else {
    state.theme = systemPrefersDark ? 'dark' : 'light';
  }
  
  applyTheme();
}

function applyTheme() {
  if (state.theme === 'light') {
    DOM.body.classList.add('light-theme');
  } else {
    DOM.body.classList.remove('light-theme');
  }
  localStorage.setItem('theme', state.theme);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  
  // Redraw simulation with updated theme colors if simulation is active
  if (state.canvasInstance) {
    state.canvasInstance.updateColors();
  }
}

// API Configuration & Modal
function initAPIConfig() {
  const savedKey = localStorage.getItem('gemini_api_key');
  const savedModel = localStorage.getItem('gemini_model');
  
  if (savedKey) {
    state.apiKey = savedKey;
    DOM.apiKeyInput.value = savedKey;
    updateBotStatus(true);
  } else {
    updateBotStatus(false);
  }
  
  if (savedModel) {
    state.selectedModel = savedModel;
    DOM.apiModelSelect.value = savedModel;
  }
}

function updateBotStatus(hasKey) {
  if (hasKey) {
    DOM.botStatus.innerText = 'Gemini AI Mode';
    DOM.botStatus.className = 'status-indicator ai';
  } else {
    DOM.botStatus.innerText = 'Local Context Mode';
    DOM.botStatus.className = 'status-indicator local';
  }
}

// Event Listeners
function registerEventListeners() {
  // Theme button
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);
  
  // API Config button
  DOM.apiConfigBtn.addEventListener('click', () => {
    DOM.apiModal.classList.remove('hidden');
  });
  
  // Close Modal
  DOM.closeModalBtn.addEventListener('click', () => {
    DOM.apiModal.classList.add('hidden');
  });
  
  DOM.apiModal.addEventListener('click', (e) => {
    if (e.target === DOM.apiModal) {
      DOM.apiModal.classList.add('hidden');
    }
  });
  
  // Save API Key
  DOM.saveApiBtn.addEventListener('click', () => {
    const key = DOM.apiKeyInput.value.trim();
    const model = DOM.apiModelSelect.value;
    
    if (key) {
      localStorage.setItem('gemini_api_key', key);
      state.apiKey = key;
      updateBotStatus(true);
    }
    
    localStorage.setItem('gemini_model', model);
    state.selectedModel = model;
    DOM.apiModal.classList.add('hidden');
    showNotification('AI Configuration Updated!', 'success');
  });
  
  // Clear API Key
  DOM.clearApiBtn.addEventListener('click', () => {
    localStorage.removeItem('gemini_api_key');
    state.apiKey = '';
    DOM.apiKeyInput.value = '';
    updateBotStatus(false);
    DOM.apiModal.classList.add('hidden');
    showNotification('Gemini API Key Cleared.', 'info');
  });
  
  // Search Form Submit
  DOM.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = DOM.searchInput.value.trim();
    if (query) {
      exploreTopic(query);
    }
  });
  
  // Tabs switching
  DOM.tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabTarget = button.getAttribute('data-tab');
      switchTab(tabTarget);
    });
  });
  
  // Reset Simulation
  DOM.simResetBtn.addEventListener('click', () => {
    if (state.canvasInstance) {
      state.canvasInstance.reset();
    }
  });
  
  // Chat submit
  DOM.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = DOM.chatInput.value.trim();
    if (message) {
      handleUserMessage(message);
    }
  });
  
  // Clear Chat
  DOM.clearChatBtn.addEventListener('click', clearChatHistory);
  
  // Quick Prompts list items
  DOM.quickPromptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const question = btn.innerText;
      handleUserMessage(question);
    });
  });
}

function initTrendingTopics() {
  DOM.trendTags.forEach(tag => {
    tag.addEventListener('click', () => {
      const topic = tag.innerText;
      DOM.searchInput.value = topic;
      exploreTopic(topic);
    });
  });
}

function switchTab(tabId) {
  DOM.tabButtons.forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  
  DOM.tabContents.forEach(content => {
    if (content.id === tabId) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });
  
  // Trigger simulation resizing if switching to canvas tab
  if (tabId === 'visual-simulation' && state.canvasInstance) {
    state.canvasInstance.resize();
  }
}

// Cognitive Search & Explorer Engine
async function exploreTopic(topic) {
  state.activeTopic = topic;
  
  // Show loading
  DOM.emptyState.classList.add('hidden');
  DOM.workspace.classList.add('hidden');
  DOM.loadingState.classList.remove('hidden');
  
  updateLoadingStatus('Searching Wikipedia and aggregate indices...', 20);
  
  try {
    // 1. Query Wikipedia Search API to get closest match page
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&format=json&origin=*`;
    const searchRes = await fetch(searchUrl).then(r => r.json());
    
    if (!searchRes.query || searchRes.query.search.length === 0) {
      throw new Error("No exact topic matches found across our platform crawls.");
    }
    
    const matchedTitle = searchRes.query.search[0].title;
    
    // 2. Fetch summary from Wikipedia Summary Rest API
    updateLoadingStatus(`Retrieving summaries for "${matchedTitle}"...`, 40);
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(matchedTitle)}`;
    const summaryData = await fetch(summaryUrl).then(r => r.json());
    
    // Extract basic information
    state.topicSummary = summaryData.extract || "No overview summary could be compiled.";
    
    // Determine subject category based on description
    let category = "General Science";
    const desc = (summaryData.description || "").toLowerCase();
    if (desc.includes("particle") || desc.includes("physics") || desc.includes("quantum") || desc.includes("energy")) category = "Physics";
    else if (desc.includes("biology") || desc.includes("organism") || desc.includes("plant") || desc.includes("cell")) category = "Biology";
    else if (desc.includes("chemical") || desc.includes("reaction") || desc.includes("element")) category = "Chemistry";
    else if (desc.includes("planet") || desc.includes("space") || desc.includes("star") || desc.includes("galaxy")) category = "Astronomy";
    else if (desc.includes("computer") || desc.includes("software") || desc.includes("algorithm") || desc.includes("network")) category = "Computer Science";
    else if (desc.includes("geology") || desc.includes("earth") || desc.includes("plate") || desc.includes("rock")) category = "Earth Science";
    else if (summaryData.description) category = summaryData.description.charAt(0).toUpperCase() + summaryData.description.slice(1);
    
    // 3. Fetch detailed sections for theories and key concepts
    updateLoadingStatus("Structuring core conceptual theories...", 60);
    const detailsUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=0&explaintext=1&titles=${encodeURIComponent(matchedTitle)}&format=json&origin=*`;
    const detailsData = await fetch(detailsUrl).then(r => r.json());
    const pageId = Object.keys(detailsData.query.pages)[0];
    const fullText = detailsData.query.pages[pageId].extract || "";
    state.topicFullText = fullText;
    
    // Create concept cards dynamically by parsing sentences/paragraphs
    state.topicConcepts = extractKeyConcepts(fullText, topic);
    
    // Set simulator simulation visual style
    determineSimType(matchedTitle, desc);
    
    // 4. Update Visual Media Assets
    updateLoadingStatus("Rendering high-quality visuals & playlists...", 80);
    
    // Image
    if (summaryData.originalimage && summaryData.originalimage.source) {
      DOM.topicImage.src = summaryData.originalimage.source;
      DOM.topicImage.classList.remove('hidden');
      DOM.topicImageCaption.innerText = summaryData.description || `Illustrated view of ${matchedTitle}.`;
    } else {
      // Fallback topic image search using Wikipedia thumbnails
      DOM.topicImage.src = "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop"; // Futuristic fallback
      DOM.topicImageCaption.innerText = `Abstract illustration matching conceptual structure of ${matchedTitle}.`;
    }
    
    // Video Embed (YouTube Search embed playlist)
    const videoQuery = matchedTitle + " educational crash course";
    DOM.topicVideo.src = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(videoQuery)}&autoplay=0&mute=1`;
    DOM.topicVideoCaption.innerText = `YouTube Educational Search Embed for: "${matchedTitle}"`;
    
    // 5. Update Theory UI Layout
    DOM.theoryTitle.innerText = matchedTitle;
    DOM.theoryCategory.innerText = category;
    DOM.theoryTagline.innerText = summaryData.description || "Synthesized cognitive lecture framework.";
    DOM.theoryOverview.innerText = state.topicSummary;
    
    // Load Concepts
    DOM.theoryConcepts.innerHTML = '';
    state.topicConcepts.forEach(c => {
      const card = document.createElement('div');
      card.className = 'concept-card';
      card.innerHTML = `
        <h4>${c.title}</h4>
        <p>${c.definition}</p>
      `;
      DOM.theoryConcepts.appendChild(card);
    });
    
    // Load Deep Dive Text
    DOM.theoryDeepDive.innerHTML = '';
    const paragraphs = fullText.split('\n\n').filter(p => p.trim().length > 120).slice(1, 4);
    if (paragraphs.length > 0) {
      paragraphs.forEach(pText => {
        const p = document.createElement('p');
        p.innerText = pText;
        DOM.theoryDeepDive.appendChild(p);
      });
    } else {
      const p = document.createElement('p');
      p.innerText = `Further deep lectures on ${matchedTitle} explore its historical development, operational frameworks, and research limits. Key equations govern its dynamics under varying thermal, magnetic, and physical conditions.`;
      DOM.theoryDeepDive.appendChild(p);
    }
    
    // Load Source Citations
    DOM.sourcesContainer.innerHTML = `
      <a href="${summaryData.content_urls?.desktop?.page || 'https://wikipedia.org'}" target="_blank" class="source-chip">
        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        Wikipedia (Encyclopedia)
      </a>
      <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(matchedTitle)}" target="_blank" class="source-chip">
        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
        YouTube Lectures
      </a>
      <a href="https://stackoverflow.com/search?q=${encodeURIComponent(matchedTitle)}" target="_blank" class="source-chip">
        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2.5" fill="none"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        Developer Q&amp;A
      </a>
    `;
    
    // Initialize Simulation
    updateLoadingStatus("Booting interactive canvas simulation...", 95);
    initSimulation();
    
    // Clear old chat log for clean start, prompt new topic welcome
    clearChatHistory();
    DOM.chatWelcomePane.classList.remove('hidden');
    DOM.chatWelcomePane.querySelector('p').innerText = `Ask me anything about "${matchedTitle}"! Below are a few suggestions to get started:`;
    
    // Transition views
    DOM.loadingState.classList.add('hidden');
    DOM.workspace.classList.remove('hidden');
    switchTab('visual-simulation');
    
    showNotification(`Successfully loaded cognitive space for "${matchedTitle}"`, 'success');
  } catch (error) {
    console.error(error);
    DOM.loadingState.classList.add('hidden');
    DOM.emptyState.classList.remove('hidden');
    showNotification(error.message || "Failed to query cognitive endpoints. Try another spelling.", "error");
  }
}

function updateLoadingStatus(text, progress) {
  DOM.loadingStatusText.innerText = `${text} (${progress}%)`;
}

// Extractor of Concepts using simple heuristics
function extractKeyConcepts(text, topic) {
  const concepts = [];
  const sentences = text.split(/[.!?]\s+/).filter(s => s.length > 40 && s.length < 250);
  
  // Find paragraphs or sentences that define things
  // E.g., looking for "is a", "refers to", "can be defined as"
  const definitionRegex = /\b(is\s+a|are\s+the|refers\s+to|describes|is\s+the|was\s+a)\b/i;
  
  let count = 0;
  for (let s of sentences) {
    if (definitionRegex.test(s) && count < 4 && !s.toLowerCase().startsWith("the " + topic.toLowerCase())) {
      // Clean sentence to make a nice card
      const words = s.split(' ');
      // Take first 3 words as title, capitalize
      const titleWords = words.slice(0, 3).join(' ').replace(/[^a-zA-Z ]/g, "");
      const title = titleWords.charAt(0).toUpperCase() + titleWords.slice(1);
      
      concepts.push({
        title: title,
        definition: s.charAt(0).toUpperCase() + s.slice(1) + '.'
      });
      count++;
    }
  }
  
  // Fallbacks if Wikipedia parsing didn't find clear sentences
  if (concepts.length === 0) {
    concepts.push({
      title: "Core Mechanics",
      definition: `Understanding the primary rules and fundamental structure that governs ${topic}.`
    });
    concepts.push({
      title: "Interconnected Systems",
      definition: `How ${topic} integrates and communicates with external structures or biological ecosystems.`
    });
    concepts.push({
      title: "Scientific Applications",
      definition: `The modern research projects and engineering breakthroughs driven by ${topic}.`
    });
  }
  
  return concepts;
}

// Determine particle simulation type
function determineSimType(title, desc) {
  const query = (title + " " + desc).toLowerCase();
  
  if (query.includes("photosynthesis") || query.includes("plant") || query.includes("chlorophyll") || query.includes("biology")) {
    state.simType = 'photosynthesis';
    DOM.simStatus.innerText = 'Simulator: Chloroplast Energy Conversion';
  } else if (query.includes("black hole") || query.includes("gravity") || query.includes("orbit") || query.includes("relativity")) {
    state.simType = 'gravity';
    DOM.simStatus.innerText = 'Simulator: Gravitational Mass Infiltration';
  } else if (query.includes("quantum") || query.includes("qubit") || query.includes("entanglement") || query.includes("atom") || query.includes("particle")) {
    state.simType = 'quantum';
    DOM.simStatus.innerText = 'Simulator: Quantum Superposition States';
  } else if (query.includes("plate tectonics") || query.includes("earthquake") || query.includes("volcano") || query.includes("crust")) {
    state.simType = 'tectonic';
    DOM.simStatus.innerText = 'Simulator: Tectonic Plate Friction';
  } else {
    state.simType = 'generic';
    DOM.simStatus.innerText = `Simulator: Flow Dynamics of ${title}`;
  }
}

// HTML5 Interactive Canvas Animation Engine
function initSimulation() {
  if (state.simAnimationId) {
    cancelAnimationFrame(state.simAnimationId);
  }
  
  const canvas = DOM.canvas;
  const ctx = canvas.getContext('2d');
  
  // Setup sizing
  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
  };
  
  resize();
  
  // Particle classes depending on simType
  const particles = [];
  const particleCount = 100;
  
  let mouse = { x: null, y: null, radius: 100, active: false };
  
  // Listen for canvas mouse/touch
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });
  
  canvas.addEventListener('mouseleave', () => {
    mouse.active = false;
  });
  
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - rect.left;
      mouse.y = e.touches[0].clientY - rect.top;
      mouse.active = true;
    }
  });
  
  canvas.addEventListener('touchend', () => {
    mouse.active = false;
  });

  // Get color schemes
  const getThemeColors = () => {
    const isLight = state.theme === 'light';
    if (state.simType === 'photosynthesis') {
      return {
        bg: isLight ? '#f1f5f9' : '#040d06',
        primary: '#10b981', // green
        secondary: '#f59e0b', // orange (light)
        trail: isLight ? 'rgba(16, 185, 129, 0.05)' : 'rgba(16, 185, 129, 0.08)'
      };
    } else if (state.simType === 'gravity') {
      return {
        bg: isLight ? '#f1f5f9' : '#030208',
        primary: '#a855f7', // purple
        secondary: '#6366f1', // indigo
        trail: isLight ? 'rgba(168, 85, 247, 0.05)' : 'rgba(168, 85, 247, 0.08)'
      };
    } else if (state.simType === 'quantum') {
      return {
        bg: isLight ? '#f1f5f9' : '#060a12',
        primary: '#06b6d4', // cyan
        secondary: '#6366f1', // indigo
        trail: isLight ? 'rgba(6, 182, 212, 0.05)' : 'rgba(6, 182, 212, 0.08)'
      };
    } else if (state.simType === 'tectonic') {
      return {
        bg: isLight ? '#f1f5f9' : '#0d0705',
        primary: '#f97316', // orange
        secondary: '#ef4444', // red
        trail: isLight ? 'rgba(249, 115, 22, 0.05)' : 'rgba(249, 115, 22, 0.08)'
      };
    } else {
      return {
        bg: isLight ? '#f1f5f9' : '#08080c',
        primary: '#6366f1', // indigo
        secondary: '#a855f7', // purple
        trail: isLight ? 'rgba(99, 102, 241, 0.05)' : 'rgba(99, 102, 241, 0.08)'
      };
    }
  };

  let colors = getThemeColors();

  class Particle {
    constructor() {
      this.reset();
    }
    
    reset() {
      const rect = canvas.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      this.x = Math.random() * this.width;
      this.y = Math.random() * this.height;
      this.size = Math.random() * 2.5 + 0.5;
      
      // Speed vectors
      if (state.simType === 'gravity') {
        // Orbiting speeds
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.5 + 0.5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
      } else {
        this.vx = (Math.random() - 0.5) * 1.2;
        this.vy = (Math.random() - 0.5) * 1.2;
      }
      
      this.life = Math.random() * 100 + 50;
      this.maxLife = this.life;
      this.color = Math.random() > 0.3 ? colors.primary : colors.secondary;
    }
    
    update() {
      const rect = canvas.getBoundingClientRect();
      this.width = rect.width;
      this.height = rect.height;
      
      // Simulation Type Specific Physics
      if (state.simType === 'gravity') {
        // Gravitational pull to center or mouse
        const targetX = mouse.active ? mouse.x : this.width / 2;
        const targetY = mouse.active ? mouse.y : this.height / 2;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 5) {
          this.reset();
        } else {
          // Gravitational law: F = G/r^2
          const force = Math.min(100 / (distance * 0.25), 2.5);
          this.vx += (dx / distance) * force * 0.08;
          this.vy += (dy / distance) * force * 0.08;
          
          // Terminal velocity
          const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
          if (speed > 5) {
            this.vx = (this.vx / speed) * 5;
            this.vy = (this.vy / speed) * 5;
          }
        }
      } else if (state.simType === 'photosynthesis') {
        // Particles drift upwards (oxygen/sugar rising) with wind effect from mouse
        this.vy -= 0.01;
        if (this.vy < -1.5) this.vy = -1.5;
        
        if (mouse.active) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            // Blow particles away like sunlight photons hitting chloroplast
            const force = (mouse.radius - dist) / mouse.radius;
            this.vx -= (dx / dist) * force * 1.5;
            this.vy -= (dy / dist) * force * 1.5;
          }
        }
        
        // Add random drift
        this.vx += (Math.random() - 0.5) * 0.05;
      } else if (state.simType === 'quantum') {
        // Superposition oscillations: wave functions
        this.x += Math.sin(this.y * 0.02 + Date.now() * 0.002) * 0.3;
        
        if (mouse.active) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            // Collapse of wave function - particles pull towards cursor instantly
            const force = (mouse.radius - dist) / mouse.radius;
            this.x += (dx / dist) * force * 3;
            this.y += (dy / dist) * force * 3;
          }
        }
      } else if (state.simType === 'tectonic') {
        // Horizontal friction movement
        this.vx = this.y > this.height / 2 ? 0.3 : -0.3;
        
        if (mouse.active) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            // Shake vectors (earthquake trigger)
            this.vx += (Math.random() - 0.5) * 4;
            this.vy += (Math.random() - 0.5) * 4;
          }
        }
      } else {
        // Generic flow towards mouse
        if (mouse.active) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.vx += (dx / dist) * force * 0.2;
            this.vy += (dy / dist) * force * 0.2;
          }
        }
      }
      
      this.x += this.vx;
      this.y += this.vy;
      
      // Decelerate general movement slightly to prevent chaos
      this.vx *= 0.98;
      this.vy *= 0.98;
      
      // Life cycles / boundaries
      this.life--;
      if (this.life <= 0 || this.x < 0 || this.x > this.width || this.y < 0 || this.y > this.height) {
        this.reset();
      }
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      // Fade out near end of life
      ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  }
  
  // Populate
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
  
  // Animation Loop
  const loop = () => {
    // Semi-transparent background clear for trail effects
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw connecting paths for quantum/tectonic networks
    if (state.simType === 'quantum' || state.simType === 'generic') {
      ctx.strokeStyle = colors.trail;
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 60) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }
    
    // Draw gravity core indicator
    if (state.simType === 'gravity') {
      const coreX = mouse.active ? mouse.x : canvas.width / (2 * (window.devicePixelRatio || 1));
      const coreY = mouse.active ? mouse.y : canvas.height / (2 * (window.devicePixelRatio || 1));
      
      // Outer aura
      const grad = ctx.createRadialGradient(coreX, coreY, 2, coreX, coreY, mouse.active ? 80 : 40);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.3, colors.primary);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(coreX, coreY, mouse.active ? 80 : 40, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Draw tectonic separator fault line
    if (state.simType === 'tectonic') {
      ctx.strokeStyle = colors.trail;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const midY = canvas.height / (2 * (window.devicePixelRatio || 1));
      ctx.moveTo(0, midY);
      ctx.lineTo(canvas.width, midY);
      ctx.stroke();
    }
    
    // Render particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    state.simAnimationId = requestAnimationFrame(loop);
  };
  
  loop();
  
  // Return instance functions
  state.canvasInstance = {
    resize: resize,
    reset: () => {
      particles.forEach(p => p.reset());
      showNotification("Simulation space reset", "info");
    },
    updateColors: () => {
      colors = getThemeColors();
      particles.forEach(p => {
        p.color = Math.random() > 0.3 ? colors.primary : colors.secondary;
      });
    }
  };
  
  window.addEventListener('resize', state.canvasInstance.resize);
}

// AI Chatbot Interface Engine
async function handleUserMessage(messageText) {
  // Append User message to container
  appendChatMessage(messageText, 'user', 'You');
  DOM.chatInput.value = '';
  
  // Collapse welcome pane if visible
  DOM.chatWelcomePane.classList.add('hidden');
  
  // Show typing indicator
  DOM.chatTyping.classList.remove('hidden');
  DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  
  // Build reply payload
  let botReply = "";
  try {
    if (state.apiKey) {
      // Direct Gemini API Call Client-Side
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${state.selectedModel}:generateContent?key=${state.apiKey}`;
      
      // Compile full system message + history in user content API form
      const systemInst = `You are Cognitive Tutor, a premium visual & theory AI learning assistant.
The user is learning about: "${state.activeTopic}".
Below is the synthesized core theory summary to use as context:
---
${state.topicSummary}
---
Additional lecture data:
${state.topicFullText.substring(0, 1000)}
---
Answer the user's questions clearly. Keep response structured with markdown lists, bold text, or markdown tables where relevant. Limit responses to 2-3 concise paragraphs.`;

      const contents = [];
      // Include history context mapping
      state.chatHistory.slice(-6).forEach(chat => {
        contents.push({
          role: chat.role === 'user' ? 'user' : 'model',
          parts: [{ text: chat.text }]
        });
      });
      // Append current message
      contents.push({
        role: 'user',
        parts: [{ text: `${systemInst}\n\nUser Question: ${messageText}` }]
      });
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: contents })
      });
      
      const data = await response.json();
      
      if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        botReply = data.candidates[0].content.parts[0].text;
      } else {
        throw new Error(data.error?.message || "Invalid API response schema from Gemini endpoint.");
      }
    } else {
      // Local fallbacks: Smart rule matching on Wikipedia context
      botReply = generateLocalResponse(messageText);
    }
  } catch (error) {
    console.error("AI API Error: ", error);
    botReply = `*Connection Error: Could not connect to Gemini API. Fallback local context answer is provided instead.*\n\n${generateLocalResponse(messageText)}`;
  }
  
  // Hide typing indicator, append bot answer
  DOM.chatTyping.classList.add('hidden');
  appendChatMessage(botReply, 'bot', 'Cognitive Tutor');
}

function appendChatMessage(text, role, name) {
  state.chatHistory.push({ role, text });
  
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-message ${role}`;
  
  const senderSpan = document.createElement('div');
  senderSpan.className = 'message-sender';
  senderSpan.innerText = name;
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'message-bubble';
  bubbleDiv.innerHTML = parseMarkdownToHTML(text);
  
  msgDiv.appendChild(senderSpan);
  msgDiv.appendChild(bubbleDiv);
  DOM.chatMessages.appendChild(msgDiv);
  
  // Scroll to bottom
  DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
}

function clearChatHistory() {
  state.chatHistory = [];
  DOM.chatMessages.innerHTML = '';
  DOM.chatWelcomePane.classList.remove('hidden');
}

// Local smart synthesizers for fallback modes
function generateLocalResponse(prompt) {
  const query = prompt.toLowerCase();
  const topic = state.activeTopic;
  const summary = state.topicSummary;
  
  // Explain like 10 year old / simple terms
  if (query.includes("10 year old") || query.includes("eli5") || query.includes("simple") || query.includes("child")) {
    let eli5Text = `Imagine **${topic}** is like a puzzle. Instead of reading complex books, think of it this way:\n\n`;
    
    if (state.simType === 'photosynthesis') {
      eli5Text += `Plants eat sunlight! They capture sunbeams like solar panels, mix them with water they drink from the soil, and carbon dioxide they breathe from the air. In return, they cook up sweet sugar to grow big, and puff out fresh oxygen for us to breathe!`;
    } else if (state.simType === 'gravity') {
      eli5Text += `A black hole is like a giant vacuum cleaner in space! It has so much heavy pulling power that anything getting too close—even light beams—gets sucked in and can never escape. It bends space like putting a heavy bowling ball on a trampoline.`;
    } else if (state.simType === 'quantum') {
      eli5Text += `Imagine flipping a coin. While it spins in the air, it is both heads and tails at the same time! That is superposition. Qubits are like that spinning coin—they can explore multiple options at once until you touch them and force them to choose heads or tails.`;
    } else {
      eli5Text += `It represents a process where small individual components (forces, chemicals, or variables) interact to perform a bigger action. It's like a team working together to accomplish a goal. ${summary.split('.').slice(0, 2).join('.')}.`;
    }
    
    return eli5Text;
  }
  
  // Applications & Real-World Use
  if (query.includes("applications") || query.includes("use") || query.includes("real world") || query.includes("benefit") || query.includes("why care")) {
    let appText = `Understanding **${topic}** has major real-world impacts. Here are the core applications:\n\n`;
    
    appText += `| Application Sector | Practical Deployment | Impact Level |\n`;
    appText += `|---|---|---|\n`;
    
    if (state.simType === 'photosynthesis') {
      appText += `| **Agriculture** | Optimizing crop yields and photosynthesis parameters. | Critical |\n`;
      appText += `| **Green Tech** | Developing artificial photosynthesis arrays to manufacture clean hydrogen fuel. | High |\n`;
      appText += `| **Ecology** | Carbon capture forestry models to combat atmospheric climate change. | Revolutionary |\n`;
    } else if (state.simType === 'gravity') {
      appText += `| **Space Travel** | Slingshot trajectory calculations utilizing mass wells. | High |\n`;
      appText += `| **Relativity** | Adjusting precise satellite time clocks (GPS coordinates depend on gravity math). | Essential |\n`;
      appText += `| **Cosmology** | Researching the boundary limits of space-time and physics. | Theoretical |\n`;
    } else if (state.simType === 'quantum') {
      appText += `| **Computing** | Qubit processing networks that decode complex molecular configurations in seconds. | Revolutionary |\n`;
      appText += `| **Cryptography** | Entangled keys that instantly disintegrate if intercepted by interceptors. | Maximum |\n`;
      appText += `| **Simulation** | Modeling atomic behaviors in high-temperature superconductors. | High |\n`;
    } else {
      appText += `| **Research Science** | Standard curriculum models and data categorization. | High |\n`;
      appText += `| **System Engineering** | Adapting energy flow systems to mimic efficient natural processes. | Medium |\n`;
      appText += `| **Information Architecture** | Indexing structured theories into public access repositories. | Essential |\n`;
    }
    
    appText += `\nThese sectors leverage the core mathematical and physical principles of ${topic} to design next-generation engineering systems.`;
    return appText;
  }
  
  // History & Origin
  if (query.includes("history") || query.includes("who discovered") || query.includes("origin") || query.includes("timeline") || query.includes("invent")) {
    return `The timeline and historical development of **${topic}** involve multiple crucial steps:\n\n* **Early Observations**: Initial conceptual definitions arose during early analytical and encyclopedia compilation periods.\n* **Scientific Breakthroughs**: Experimental proof confirmed the underlying mathematics, establishing ${topic} in physics and biology text indices.\n* **Modern Integration**: Researchers today use high-resolution satellites, electron microscopes, and advanced supercomputers to verify fine details and structural actions.\n\n*For exhaustive dates and names, search engines index complete lists of published academic papers in this space.*`;
  }
  
  // Math & Formulas
  if (query.includes("math") || query.includes("formula") || query.includes("equation") || query.includes("quantify")) {
    let mathText = `To study **${topic}** quantitatively, scientists represent the dynamics using mathematical formulations:\n\n`;
    
    if (state.simType === 'photosynthesis') {
      mathText += `The chemical reaction equation is:\n\n\\[6CO_2 + 6H_2O \\xrightarrow{\\text{Light Energy}} C_6H_{12}O_6 + 6O_2\\]\n\nThis models the conversion rate of carbon inputs and water into carbohydrates and oxygen molecules.`;
    } else if (state.simType === 'gravity') {
      mathText += `The Schwarzschild radius formula calculating the event horizon boundary is:\n\n\\[R_s = \\frac{2GM}{c^2}\\]\n\nWhere:\n* \\(G\\) is the Gravitational constant\n* \\(M\\) is the mass of the black hole\n* \\(c\\) is the speed of light`;
    } else if (state.simType === 'quantum') {
      mathText += `A single qubit quantum superposition state is modeled by:\n\n\\[|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle\\]\n\nUnder the normalization condition:\n\n\\[|\\alpha|^2 + |\\beta|^2 = 1\\]\n\nThis represents the probability amplitudes of the qubit collapse.`;
    } else {
      mathText += `Generalized energy flow rates can be calculated as:\n\n\\[E_{out} = \\eta \\cdot E_{in}\\]\n\nWhere \\(\\eta\\) represents conversion efficiency parameters within system constraints.`;
    }
    
    return mathText;
  }
  
  // Keyword mapping lookup within loaded Wikipedia fulltext
  const keywordMatches = [];
  const queryWords = query.replace(/[^a-zA-Z0-9 ]/g, "").split(" ").filter(w => w.length > 3);
  
  if (state.topicFullText && queryWords.length > 0) {
    const sentences = state.topicFullText.split(/[.!?]\s+/);
    for (let s of sentences) {
      for (let word of queryWords) {
        if (s.toLowerCase().includes(word) && !keywordMatches.includes(s) && keywordMatches.length < 3) {
          keywordMatches.push(s);
        }
      }
    }
  }
  
  if (keywordMatches.length > 0) {
    return `Based on page archives, here are key theoretical insights relating to your inquiry:\n\n${keywordMatches.map(s => `* ${s.trim()}.`).join('\n')}\n\n*If you wish to run open-ended conversational AI, configuration tools in the header accept Google Gemini API Keys.*`;
  }
  
  // Final fallback general answer
  return `Regarding **${topic}**, the core concepts show that it is deeply linked with nearby energy profiles. Here is a summary overview of what is currently known:\n\n${summary}\n\nFeel free to specify if you want to know about **real-world applications**, **math formulas**, or **simplified ELI5 explanations**!`;
}

// Markdown parser helper for chat bubbles (supports tables, lists, display math, bold)
function parseMarkdownToHTML(md) {
  let html = md;
  
  // Replace escape sequences for LaTeX
  // Display Math: \[ ... \] -> <div class="math display"> ... </div>
  html = html.replace(/\\\[([\s\S]*?)\\\]/g, (match, p1) => {
    return `<div class="math-display">$$${p1.trim()}$$</div>`;
  });
  
  // Inline Math: \( ... \) -> <span class="math inline"> ... </span>
  html = html.replace(/\\\((.*?)\\\)/g, (match, p1) => {
    return `<span class="math-inline">$${p1.trim()}$</span>`;
  });

  // Table parser
  const lines = html.split('\n');
  let tableActive = false;
  let tableHeaderParsed = false;
  let parsedLines = [];
  let tableRows = [];
  
  for (let line of lines) {
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      tableActive = true;
      const cells = line.split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      if (line.includes('---')) {
        // Skip separator line
        continue;
      }
      
      tableRows.push(cells);
    } else {
      if (tableActive) {
        // Flush table
        let tableHTML = '<table>';
        tableRows.forEach((row, rIdx) => {
          tableHTML += '<tr>';
          row.forEach(cell => {
            const tag = rIdx === 0 ? 'th' : 'td';
            tableHTML += `<${tag}>${cell}</${tag}>`;
          });
          tableHTML += '</tr>';
        });
        tableHTML += '</table>';
        parsedLines.push(tableHTML);
        
        tableActive = false;
        tableRows = [];
      }
      parsedLines.push(line);
    }
  }
  // Flush final table if active
  if (tableActive) {
    let tableHTML = '<table>';
    tableRows.forEach((row, rIdx) => {
      tableHTML += '<tr>';
      row.forEach(cell => {
        const tag = rIdx === 0 ? 'th' : 'td';
        tableHTML += `<${tag}>${cell}</${tag}>`;
      });
      tableHTML += '</tr>';
    });
    tableHTML += '</table>';
    parsedLines.push(tableHTML);
  }
  
  html = parsedLines.join('\n');

  // Bold (**text**)
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Bullet points (* text or - text)
  html = html.replace(/^\s*[\*\-]\s+(.*)$/gm, '<li>$1</li>');
  // Wrap list items in <ul>
  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
  // Deduplicate nested <ul>
  html = html.replace(/<\/ul>\s*<ul>/g, '');

  // Line breaks
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

// UI notification helper
function showNotification(message, type = 'info') {
  // Create toast
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.right = '20px';
  toast.style.padding = '12px 24px';
  toast.style.borderRadius = '8px';
  toast.style.color = '#fff';
  toast.style.fontFamily = 'var(--font-family-title)';
  toast.style.fontWeight = '600';
  toast.style.fontSize = '0.9rem';
  toast.style.zIndex = '9999';
  toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
  toast.style.transform = 'translateY(100px)';
  toast.style.opacity = '0';
  toast.style.transition = 'all var(--transition-fast)';
  
  if (type === 'success') {
    toast.style.background = 'var(--color-success)';
  } else if (type === 'error') {
    toast.style.background = 'var(--color-error)';
  } else {
    toast.style.background = 'var(--accent-primary)';
  }
  
  toast.innerText = message;
  document.body.appendChild(toast);
  
  // Trigger transition
  setTimeout(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  }, 100);
  
  // Remove after 3.5 seconds
  setTimeout(() => {
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3500);
}
