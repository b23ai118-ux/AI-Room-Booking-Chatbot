/* =========================================
   NEXSTAY AI – CHATBOT ENGINE
   Intelligent Response System
   ========================================= */

'use strict';

// ===== ROOM DATABASE =====
const ROOM_DATABASE = {
    'single': {
        name: 'Single Room',
        price: 99,
        capacity: 1,
        amenities: ['WiFi', 'Smart TV', 'AC', 'Workspace'],
        status: 'available',
        description: 'A cozy, minimalist room designed for solo travelers seeking comfort and productivity.'
    },
    'deluxe': {
        name: 'Deluxe Room',
        price: 199,
        capacity: 2,
        amenities: ['WiFi', 'Smart TV', 'AC', 'Breakfast'],
        status: 'available',
        description: 'A luxurious room with a king-size bed, city views, and premium amenities for couples.'
    },
    'family': {
        name: 'Family Room',
        price: 279,
        capacity: 4,
        amenities: ['WiFi', 'Smart TV', 'AC', 'Kids Area', 'Breakfast'],
        status: 'available',
        description: 'Spacious room with two queen beds, perfect for families with children.'
    },
    'executive': {
        name: 'Executive Suite',
        price: 349,
        capacity: 2,
        amenities: ['WiFi', 'Dining Area', 'Jacuzzi', 'Butler Service', 'City View'],
        status: 'available',
        description: 'An elegant suite with separate living and dining areas, ideal for business travelers.'
    },
    'conference': {
        name: 'Conference Room',
        price: 499,
        capacity: 20,
        amenities: ['WiFi', 'Projector', 'AV System', 'Catering', 'Whiteboard'],
        status: 'available',
        description: 'A fully equipped meeting room for business events, presentations, and workshops.'
    },
    'premium': {
        name: 'Premium Suite',
        price: 699,
        capacity: 3,
        amenities: ['WiFi', 'Jacuzzi', 'Minibar', 'Spa Access', 'Private Terrace', 'Ocean View'],
        status: 'booked',
        description: 'Our most exclusive accommodation — a presidential suite with breathtaking views and unparalleled luxury.'
    }
};

// ===== CHATBOT INTENT PATTERNS =====
const INTENTS = [
    {
        patterns: [/hello|hi|hey|greet|good (morning|afternoon|evening)/i],
        handler: 'greeting'
    },
    {
        patterns: [/available|availability|which.*room|show.*room|list.*room|all room|any room|see room/i],
        handler: 'showAvailableRooms'
    },
    {
        patterns: [/cheap|budget|affordable|lowest|minimum|least expensive|best price|economical/i],
        handler: 'cheapestRoom'
    },
    {
        patterns: [/expensive|luxury|premium|best|finest|most expensive|top|opulent/i],
        handler: 'premiumRoom'
    },
    {
        patterns: [/single|solo|one person|one guest|by myself|alone/i],
        handler: 'singleRoom'
    },
    {
        patterns: [/deluxe|king.*bed|couple|romantic/i],
        handler: 'deluxeRoom'
    },
    {
        patterns: [/family|kids|children|child|4 person|four person|two bed|twin bed/i],
        handler: 'familyRoom'
    },
    {
        patterns: [/executive|business.*suite|suite.*business|corporate/i],
        handler: 'executiveRoom'
    },
    {
        patterns: [/conference|meeting|corporate.*event|seminar|workshop|presentation/i],
        handler: 'conferenceRoom'
    },
    {
        patterns: [/premium|presidential|vip|penthouse|ocean.*view/i],
        handler: 'premiumRoom'
    },
    {
        patterns: [/book|reserve|reservation|want.*room|get.*room|i.*like.*room|make.*booking/i],
        handler: 'bookingIntent'
    },
    {
        patterns: [/price|cost|rate|how much|fee|charge|tariff/i],
        handler: 'pricingInfo'
    },
    {
        patterns: [/amenity|amenities|facilities|include|what.*offer|feature/i],
        handler: 'amenitiesInfo'
    },
    {
        patterns: [/check.?in|arrival|arrive/i],
        handler: 'checkinInfo'
    },
    {
        patterns: [/check.?out|departure|depart/i],
        handler: 'checkoutInfo'
    },
    {
        patterns: [/cancel|cancellation|refund/i],
        handler: 'cancellationInfo'
    },
    {
        patterns: [/wifi|internet|connection|network/i],
        handler: 'wifiInfo'
    },
    {
        patterns: [/breakfast|food|meal|dining|restaurant|eat/i],
        handler: 'foodInfo'
    },
    {
        patterns: [/parking|car|vehicle|garage/i],
        handler: 'parkingInfo'
    },
    {
        patterns: [/pet|dog|cat|animal/i],
        handler: 'petInfo'
    },
    {
        patterns: [/thank|thanks|great|awesome|wonderful|perfect|excellent/i],
        handler: 'appreciation'
    },
    {
        patterns: [/bye|goodbye|see you|farewell|that.*all/i],
        handler: 'farewell'
    },
    {
        patterns: [/help|assist|support|what.*can|what.*do/i],
        handler: 'helpMenu'
    }
];

// ===== RESPONSE GENERATORS =====
const RESPONSES = {
    greeting() {
        const greetings = [
            `👋 Welcome to **NexStay AI**! I'm your personal concierge, ready to help you find the perfect room. What can I assist you with today?`,
            `✨ Hello there! I'm thrilled to help you with your stay at NexStay. Whether you're looking for availability, pricing, or making a reservation — I've got you covered!`,
            `🌟 Hi! Great to have you here. I can help you discover our rooms, check availability, and walk you through the booking process. What are you looking for?`
        ];
        return greetings[Math.floor(Math.random() * greetings.length)];
    },

    showAvailableRooms() {
        const available = Object.values(ROOM_DATABASE).filter(r => r.status === 'available');
        let msg = `🏨 Here are our **currently available rooms**:\n\n`;
        available.forEach(room => {
            msg += `• **${room.name}** — $${room.price}/night | Up to ${room.capacity} guest${room.capacity > 1 ? 's' : ''}\n`;
        });
        msg += `\nAll rooms include complimentary high-speed WiFi. Would you like details on any specific room?`;
        return msg;
    },

    cheapestRoom() {
        const room = ROOM_DATABASE.single;
        return `💰 Our most budget-friendly option is the **${room.name}** at just **$${room.price}/night**!\n\n✅ It includes: ${room.amenities.join(', ')}.\n\n${room.description}\n\nWould you like to book it?`;
    },

    premiumRoom() {
        const room = ROOM_DATABASE.premium;
        const status = room.status === 'available' ? '✅ Currently available!' : '⚠️ Currently fully booked — join our waitlist!';
        return `👑 Our crown jewel is the **${room.name}** at **$${room.price}/night**!\n\n${status}\n\n🌟 Includes: ${room.amenities.join(', ')}.\n\n${room.description}\n\nShall I arrange this for you?`;
    },

    singleRoom() {
        const room = ROOM_DATABASE.single;
        return `🛏️ Perfect for solo travelers! The **${room.name}** is available at **$${room.price}/night**.\n\n✅ Amenities: ${room.amenities.join(', ')}\n\n${room.description}\n\nReady to book? Click the [Book Now](#booking) button or tell me your preferred dates!`;
    },

    deluxeRoom() {
        const room = ROOM_DATABASE.deluxe;
        return `🛏️ Excellent choice! The **${room.name}** is available at **$${room.price}/night**.\n\n✅ Amenities: ${room.amenities.join(', ')}\n\n${room.description}\n\nWould you like to proceed with the booking?`;
    },

    familyRoom() {
        const room = ROOM_DATABASE.family;
        return `👨‍👩‍👧‍👦 Great choice for families! The **${room.name}** accommodates up to ${room.capacity} guests at **$${room.price}/night**.\n\n✅ Amenities: ${room.amenities.join(', ')}\n\n${room.description}\n\nWould you like to book this room?`;
    },

    executiveRoom() {
        const room = ROOM_DATABASE.executive;
        return `💼 Our **${room.name}** is ideal for business travelers — available at **$${room.price}/night**.\n\n✅ Amenities: ${room.amenities.join(', ')}\n\n${room.description}\n\nShall I help you with the booking?`;
    },

    conferenceRoom() {
        const room = ROOM_DATABASE.conference;
        return `🏢 Our **${room.name}** is perfect for your event! Capacity: up to ${room.capacity} people, priced at **$${room.price}/day**.\n\n✅ Equipped with: ${room.amenities.join(', ')}\n\n${room.description}\n\nWould you like to reserve this space?`;
    },

    bookingIntent() {
        return `📅 I'd love to help you book a room! Here's what to do:\n\n1️⃣ Scroll to our **Rooms section** to pick your preferred room\n2️⃣ Click **"Book Now"** to go directly to the booking form\n3️⃣ Or use our [Booking Form](#booking) and fill in your details\n\nAlternatively, tell me which room you're interested in and I'll give you all the details!`;
    },

    pricingInfo() {
        return `💳 **Our Room Rates** (per night):\n\n• Single Room — **$99**\n• Deluxe Room — **$199**\n• Family Room — **$279**\n• Executive Suite — **$349**\n• Conference Room — **$499**\n• Premium Suite — **$699**\n\nAll prices include taxes and complimentary WiFi. Which room interests you?`;
    },

    amenitiesInfo() {
        return `🌟 **All rooms include:**\n• High-speed WiFi\n• 24/7 room service\n• Smart thermostat\n• Premium toiletries\n\n**Premium add-ons** (by room type):\n• Breakfast service\n• Butler service\n• Jacuzzi/Spa access\n• City/Ocean views\n• Conference AV equipment\n\nWould you like details on a specific room's amenities?`;
    },

    checkinInfo() {
        return `🕐 **Check-in Information:**\n\n• Standard check-in: **3:00 PM**\n• Early check-in available from 12:00 PM (subject to availability)\n• Express check-in available through our app\n• 24/7 front desk assistance\n\nNeed an early check-in? Mention it in the Special Requests field when booking!`;
    },

    checkoutInfo() {
        return `🕐 **Check-out Information:**\n\n• Standard check-out: **11:00 AM**\n• Late check-out available until 2:00 PM for a nominal fee\n• Express checkout via in-room TV or app\n\nNeed a late checkout? We're happy to accommodate — just ask!`;
    },

    cancellationInfo() {
        return `❌ **Cancellation Policy:**\n\n• **Free cancellation** up to 48 hours before check-in\n• Cancellations within 48 hours: 1 night charge\n• No-shows: Full stay charge applies\n\nWe recommend trip insurance for peace of mind. Need to cancel a booking? Contact us at bookings@nexstay.ai`;
    },

    wifiInfo() {
        return `📶 **WiFi at NexStay AI:**\n\n• **Complimentary** high-speed WiFi in all rooms\n• Speed: Up to **500 Mbps** fiber optic\n• Network: NexStay-Premium\n• No passwords needed — auto-connects on check-in\n\nOur conference room supports dedicated 1 Gbps for events!`;
    },

    foodInfo() {
        return `🍽️ **Dining Options:**\n\n• **Skyline Restaurant** — Open 7 AM to 11 PM (Level 30)\n• **The Lounge Bar** — Cocktails & light bites, 4 PM - 2 AM\n• **24/7 Room Service** — Full menu available\n• **Breakfast buffet** — Included with Deluxe, Family & Executive rooms\n\nDietary restrictions? Our chefs accommodate all needs with advance notice!`;
    },

    parkingInfo() {
        return `🚗 **Parking Information:**\n\n• **Valet parking** available — $25/night\n• **Self-parking** in our secure garage — $18/night\n• Electric vehicle charging stations available\n• 24/7 security surveillance\n\nPlease mention your vehicle in Special Requests when booking!`;
    },

    petInfo() {
        return `🐾 **Pet Policy:**\n\n• We are a **pet-friendly** hotel! 🐕\n• Pets under 25 lbs welcome in select rooms\n• Pet fee: $50/night\n• Complimentary welcome kit (bed, bowls, treats)\n\nAvailable in: Single and Deluxe rooms only. Please inform us at booking — limited pet-friendly rooms!`;
    },

    appreciation() {
        const replies = [
            `😊 You're very welcome! Is there anything else I can help you with today?`,
            `🌟 It's my pleasure! Feel free to ask if you need anything else.`,
            `✨ Glad I could help! Ready to book your perfect room?`
        ];
        return replies[Math.floor(Math.random() * replies.length)];
    },

    farewell() {
        return `👋 Thank you for visiting NexStay AI! We hope to welcome you soon. Have a wonderful day! 🌟`;
    },

    helpMenu() {
        return `🤖 **I can help you with:**\n\n• 🏨 Room availability & details\n• 💰 Pricing & packages\n• 📅 Making a reservation\n• ✅ Amenities & facilities\n• 🕐 Check-in / check-out times\n• ❌ Cancellation policy\n• 📶 WiFi & tech features\n• 🍽️ Dining options\n• 🚗 Parking info\n• 🐾 Pet policy\n\nJust type your question naturally — I understand you!`;
    },

    fallback() {
        const replies = [
            `🤔 I'm not sure I understood that. Could you rephrase? I can help with room availability, pricing, booking, amenities, and more!`,
            `💭 Hmm, let me think... I might need a bit more context. Try asking about specific rooms, availability, pricing, or use one of the suggested queries below!`,
            `🔍 I didn't quite catch that. You can ask me things like "Show me available rooms", "What's your cheapest room?", or "Book a deluxe room" — I'll handle the rest!`
        ];
        return replies[Math.floor(Math.random() * replies.length)];
    }
};

// ===== CHATBOT CLASS =====
class NexStayChatbot {
    constructor() {
        this.messagesEl = document.getElementById('chatMessages');
        this.inputEl = document.getElementById('chatInput');
        this.sendBtn = document.getElementById('chatSendBtn');
        this.clearBtn = document.getElementById('clearChatBtn');
        this.history = [];
        this.isTyping = false;

        if (!this.messagesEl || !this.inputEl) return;

        this.bindEvents();
    }

    bindEvents() {
        // Send on button click
        this.sendBtn.addEventListener('click', () => this.handleUserMessage());

        // Send on Enter key
        this.inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleUserMessage();
            }
        });

        // Clear chat
        if (this.clearBtn) {
            this.clearBtn.addEventListener('click', () => this.clearChat());
        }
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }

    formatMarkdown(text) {
        // Bold
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Italic
        text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
        // Links [text](url)
        text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#818cf8; text-decoration:underline;">$1</a>');
        // Newlines to <br>
        text = text.replace(/\n/g, '<br>');
        return text;
    }

    addMessage(content, type = 'bot') {
        const message = document.createElement('div');
        message.className = `message ${type}-message`;

        const avatar = document.createElement('div');
        avatar.className = `message-avatar ${type}-avatar`;
        avatar.innerHTML = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';

        const msgContent = document.createElement('div');
        msgContent.className = 'message-content';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';

        if (type === 'bot') {
            bubble.innerHTML = this.formatMarkdown(content);
        } else {
            bubble.textContent = content;
        }

        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = this.getCurrentTime();

        msgContent.appendChild(bubble);
        msgContent.appendChild(time);

        message.appendChild(avatar);
        message.appendChild(msgContent);

        this.messagesEl.appendChild(message);
        this.scrollToBottom();

        // Store in history
        this.history.push({ role: type, content });
    }

    showTypingIndicator() {
        const typing = document.createElement('div');
        typing.className = 'message bot-message';
        typing.id = 'typingIndicator';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar bot-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const msgContent = document.createElement('div');
        msgContent.className = 'message-content';

        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;

        msgContent.appendChild(indicator);
        typing.appendChild(avatar);
        typing.appendChild(msgContent);

        this.messagesEl.appendChild(typing);
        this.scrollToBottom();
        this.isTyping = true;
    }

    removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
        this.isTyping = false;
    }

    scrollToBottom() {
        this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    }

    detectIntent(input) {
        const normalized = input.toLowerCase().trim();

        for (const intent of INTENTS) {
            for (const pattern of intent.patterns) {
                if (pattern.test(normalized)) {
                    return intent.handler;
                }
            }
        }
        return 'fallback';
    }

    generateResponse(userInput) {
        const intentHandler = this.detectIntent(userInput);
        const responseFn = RESPONSES[intentHandler] || RESPONSES.fallback;
        return responseFn();
    }

    handleUserMessage() {
        const input = this.inputEl.value.trim();
        if (!input || this.isTyping) return;

        // Add user message
        this.addMessage(input, 'user');
        this.inputEl.value = '';
        this.inputEl.focus();

        // Show typing animation
        this.showTypingIndicator();

        // Simulate AI thinking delay
        const delay = 800 + Math.random() * 800;
        setTimeout(() => {
            this.removeTypingIndicator();
            const response = this.generateResponse(input);
            this.addMessage(response, 'bot');
        }, delay);
    }

    clearChat() {
        // Keep only welcome message
        const welcomeMsg = document.getElementById('welcomeMsg');
        this.messagesEl.innerHTML = '';
        if (welcomeMsg) {
            const fresh = document.createElement('div');
            fresh.className = 'message bot-message';
            fresh.id = 'welcomeMsg';
            fresh.innerHTML = `
                <div class="message-avatar bot-avatar"><i class="fas fa-robot"></i></div>
                <div class="message-content">
                    <div class="message-bubble">👋 Hello! I'm your NexStay AI Concierge. I can help you find and book the perfect room. What are you looking for today?</div>
                    <span class="message-time">${this.getCurrentTime()}</span>
                </div>
            `;
            this.messagesEl.appendChild(fresh);
        }
        this.history = [];
    }
}

// ===== GLOBAL SEND SUGGESTION FUNCTION =====
function sendSuggestion(text) {
    const input = document.getElementById('chatInput');
    if (input && window.nexstayChatbot) {
        input.value = text;
        window.nexstayChatbot.handleUserMessage();
    }
}

// ===== INIT CHATBOT =====
document.addEventListener('DOMContentLoaded', () => {
    window.nexstayChatbot = new NexStayChatbot();
});
