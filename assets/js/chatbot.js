/**
 * CHATBOT.JS - Sistema de Chat com IA
 * Responsável por: chat modal, respostas inteligentes, qualificação de leads
 */

class ChatbotController {
    constructor() {
        this.isOpen = false;
        this.conversation = [];
        this.leadData = {};
        this.setupChatbot();
    }

    setupChatbot() {
        this.createChatModal();
        this.setupEventListeners();
        this.initializeAI();
    }

    createChatModal() {
        const modal = document.createElement('div');
        modal.id = 'chatModal';
        modal.className = 'fixed inset-0 bg-black/50 hidden z-50 flex items-center justify-center';
        
        modal.innerHTML = `
            <div class="bg-white rounded-2xl shadow-2xl m-4 max-w-md w-full overflow-hidden">
                <!-- Header -->
                <div class="bg-gradient-to-r from-green-500 to-green-600 p-4 text-white">
                    <div class="flex justify-between items-center">
                        <div class="flex items-center space-x-3">
                            <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <i class="fas fa-robot text-white"></i>
                            </div>
                            <div>
                                <h3 class="font-bold">Sofia - Assistente Virtual</h3>
                                <p class="text-xs opacity-90">Bradesco Saúde Empresarial</p>
                            </div>
                        </div>
                        <button onclick="this.closeChatModal()" class="text-white/80 hover:text-white">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Messages -->
                <div id="chatMessages" class="h-80 overflow-y-auto p-4 bg-gray-50">
                    <!-- Mensagens aparecerão aqui -->
                </div>
                
                <!-- Input -->
                <div class="p-4 border-t bg-white">
                    <div class="flex space-x-2">
                        <input type="text" id="chatInput" placeholder="Digite sua mensagem..." 
                               class="flex-1 px-4 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500">
                        <button onclick="this.sendChatMessage()" class="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full transition-colors">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                    
                    <!-- Quick Actions -->
                    <div class="flex space-x-2 mt-3">
                        <button onclick="this.quickAction('precos')" class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs hover:bg-blue-200 transition-colors">
                            Ver Preços
                        </button>
                        <button onclick="this.quickAction('hospitais')" class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs hover:bg-purple-200 transition-colors">
                            Hospitais
                        </button>
                        <button onclick="this.quickAction('agendar')" class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs hover:bg-green-200 transition-colors">
                            Agendar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    setupEventListeners() {
        // Enter key no input
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && this.isOpen) {
                this.sendChatMessage();
            }
        });

        // Botão fechar
        