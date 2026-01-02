// App State
const state = {
    products: [],
    kb: null,
    cart: []
};

// DOM Elements
const productContainer = document.getElementById('product-container');
const chatToggle = document.getElementById('chat-toggle');
const chatWidget = document.getElementById('chat-widget');
const closeChat = document.getElementById('close-chat');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const cartCount = document.getElementById('cart-count');

// Initialize App
async function init() {
    try {
        const response = await fetch('./data/rc-kb.json');
        const data = await response.json();
        state.products = data.products;
        state.kb = data;
        renderProducts();
    } catch (error) {
        console.error('Error loading knowledge base:', error);
    }
}

// Render Products
function renderProducts() {
    productContainer.innerHTML = state.products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.category}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <span class="price">$${product.price}</span>
                <p>${product.description}</p>
                <button class="btn btn-primary" onclick="addToCart(${product.id})" style="width: 100%;">Add to Fleet</button>
            </div>
        </div>
    `).join('');
}

// Shopping Cart (Simple)
window.addToCart = (id) => {
    state.cart.push(id);
    cartCount.textContent = state.cart.length;

    // Add micro-animation
    cartCount.style.transform = 'scale(1.5)';
    setTimeout(() => cartCount.style.transform = 'scale(1)', 200);
};

// Chat UI Controls
chatToggle.onclick = () => chatWidget.classList.add('active');
closeChat.onclick = () => chatWidget.classList.remove('active');

// RAG-Lite Logic (Simulation)
function getResponse(query) {
    query = query.toLowerCase();

    // 1. Check FAQ for direct matches
    const faqMatch = state.kb.faq.find(f => {
        const q = f.question.toLowerCase();
        return query.includes(q.split(' ').slice(0, 4).join(' ')) ||
            (query.includes('motor') && q.includes('motor')) ||
            (query.includes('battery') && q.includes('battery')) ||
            (query.includes('waterproof') && q.includes('waterproof')) ||
            (query.includes('tool') && q.includes('tool')) ||
            (query.includes('beginner') && q.includes('beginner'));
    });
    if (faqMatch) return faqMatch.answer;

    // 2. Technical Recommendation Engine
    let bestMatch = null;
    let maxScore = 0;

    state.products.forEach(p => {
        let score = 0;
        const pName = p.name.toLowerCase();
        const pCat = p.category.toLowerCase();
        const pTags = p.tags.map(t => t.toLowerCase());

        // Keyword scoring
        if (query.includes(pName.split(' ')[0])) score += 10;
        if (query.includes(pCat.split(' ')[0])) score += 5;
        pTags.forEach(tag => { if (query.includes(tag)) score += 3; });

        // Terrain matching
        if (p.terrain.toLowerCase().split(', ').some(t => query.includes(t))) score += 4;

        // Speed interest
        if ((query.includes('fast') || query.includes('speed')) && parseInt(p.speed) > 50) score += 5;

        if (score > maxScore) {
            maxScore = score;
            bestMatch = p;
        }
    });

    if (bestMatch && maxScore > 2) {
        const specs = Object.entries(bestMatch.specs).map(([key, val]) => `${key}: ${val}`).join(', ');
        return `I recommend the ${bestMatch.name}. It's a ${bestMatch.category} perfect for ${bestMatch.terrain}. \n\nKey Specs: ${specs}. Hit speed: ${bestMatch.speed}.`;
    }

    return "I'm not exactly sure about that. Try asking about specific terrains (off-road, street, crawl), speed requirements, or maintenance tools!";
}

function addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function handleSendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInput.value = '';

    // Simulate "Thinking"
    setTimeout(() => {
        const response = getResponse(text);
        addMessage(response, 'bot');
    }, 600);
}

sendBtn.onclick = handleSendMessage;
chatInput.onkeypress = (e) => { if (e.key === 'Enter') handleSendMessage(); };

// Start App
init();
