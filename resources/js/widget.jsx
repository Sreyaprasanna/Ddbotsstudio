import '../css/app.css';

import ChatbotWidget from '@/Components/ChatbotWidget';
import { createRoot } from 'react-dom/client';

const element = document.getElementById('chatbot-root');

if (element) {
    const chatbot = JSON.parse(element.dataset.chatbot);

    createRoot(element).render(
        <div className="h-dvh w-full overflow-hidden bg-white">
            <ChatbotWidget
                chatbot={chatbot}
                menuUrl={element.dataset.menuUrl}
                selectUrl={element.dataset.selectUrl}
                publicMode={true}
            />
        </div>,
    );
}
