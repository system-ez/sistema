// js/zeq-assistant.js - CÓDIGO COMPLETO CORREGIDO

class ZeqAssistant {
    constructor() {
        this.isOpen = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.conversationHistory = [];
        this.systemData = this.initializeSystemData();
        this.lastDataHash = '';
        this.currentProcessing = null;
        this.certificadosContexto = null;
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        this.hasShownWelcome = false; // NUEVO: Controlar si ya se mostró el mensaje de bienvenida
        this.toastTimeout = null; // NUEVO: Para controlar el timeout del toast
        this.setupGlobalEventListeners();
        this.initializeZeq();
        this.startRealTimeMonitoring();
    }

    initializeSystemData() {
        return {
            cursos: [],
            estudiantes: [],
            instructores: [],
            pagos: [],
            asistenciasUnidades: [],
            calificaciones: [],
            usuarios: [],
            recordatorios: [],
            certificados: [],
            plantillasCertificados: [],
            backups: [],
            configuraciones: [],
            notificaciones: [],
            logsAuditoria: []
        };
    }

    initializeZeq() {
        if (document.getElementById('zeqAssistant')) {
            return;
        }

        this.createZeqHTML();
        this.setupEventListeners();
        this.loadPosition();
        this.loadConversationHistory();
        this.loadAllSystemData();
        
        // NUEVO: NO mostrar mensaje de bienvenida automáticamente
        // Solo se mostrará cuando se abra el chat por primera vez
    }
    //interfaz de usuario
        createZeqHTML() {
        const zeqHTML = `
            <div class="chatbot-container" id="zeqAssistant">
                <div class="chatbot-modal" id="chatbotModal">
                    <div class="chatbot-header">
                        <div class="header-title">
                            <span class="chatbot-status" id="chatbotStatus"></span>
                            <i class="fas fa-robot"></i>
                            <div class="title-text">
                                <span class="main-title">Zeq - Asistente Inteligente</span>
                                <span class="sub-title">Versión 4.2</span>
                            </div>
                        </div>
                        <div class="header-actions">
                            <button class="header-btn" id="refreshData" title="Actualizar datos">
                                <i class="fas fa-sync-alt"></i>
                            </button>
                            <button class="header-btn" id="clearChat" title="Limpiar chat">
                                <i class="fas fa-eraser"></i>
                            </button>
                            <button class="chatbot-close" id="closeChatbot" title="Cerrar">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="chatbot-messages" id="chatMessages"></div>
                    
                    <div class="typing-indicator" id="typingIndicator">
                        <div class="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span id="typingText">Zeq está analizando tu pregunta...</span>
                    </div>
                    
                    <div class="quick-actions" id="quickActions">
                        <button class="quick-action" data-action="ayuda" title="Mostrar todos los comandos">
                            <i class="fas fa-question-circle"></i>
                            <span>Ayuda / Comandos</span>
                        </button>
                    </div>
                    
                    <div class="chatbot-input-container">
                        <div class="input-wrapper">
                            <div class="text-area-container">
                                <textarea class="chatbot-input" id="chatInput" 
                                       placeholder="Pregunta a Zeq sobre estudiantes, cursos, pagos, certificados..." 
                                       maxlength="1000"
                                       autocomplete="off"
                                       rows="1"></textarea>
                                <div class="textarea-controls">
                                    <button class="new-line-btn" id="newLineBtn" title="Nueva línea (Shift+Enter)">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>
                                </div>
                            </div>
                            <button class="chatbot-send" id="sendMessage" title="Enviar mensaje">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </div>
                        <div class="input-hint" id="inputHint">
                            Presiona Enter para enviar • Shift+Enter para nueva línea • /ayuda para comandos
                        </div>
                    </div>
                </div>
                
                <button class="chatbot-button" id="chatbotButton" title="Abrir Zeq Assistant">
                    <i class="fas fa-robot"></i>
                    <span class="notification-dot" id="notificationDot"></span>
                    <span class="update-indicator" id="updateIndicator"></span>
                    <span class="notification-count" id="notificationCount"></span>
                </button>
            </div>
            
            <style>
                .chatbot-container {
                    position: fixed;
                    z-index: 999999;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    bottom: 20px;
                    right: 20px;
                }
                
                .chatbot-button {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border: none;
                    color: white;
                    font-size: 24px;
                    cursor: pointer;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    transition: all 0.3s ease;
                    outline: none;
                }
                
                .chatbot-button:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(0,0,0,0.3);
                }
                
                .chatbot-button:active {
                    transform: scale(0.95);
                }
                
                .notification-dot {
                    position: absolute;
                    top: 5px;
                    right: 5px;
                    width: 12px;
                    height: 12px;
                    background: #ff4757;
                    border-radius: 50%;
                    display: none;
                }
                
                .notification-count {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    background: #ff4757;
                    color: white;
                    font-size: 12px;
                    min-width: 18px;
                    height: 18px;
                    border-radius: 9px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    display: none;
                    padding: 0 5px;
                }
                
                .update-indicator {
                    position: absolute;
                    bottom: 5px;
                    right: 5px;
                    width: 8px;
                    height: 8px;
                    background: #2ed573;
                    border-radius: 50%;
                    display: none;
                    animation: pulse 2s infinite;
                }
                
                .chatbot-modal {
                    position: absolute;
                    bottom: 80px;
                    right: 0;
                    width: 450px;
                    height: 650px;
                    background: white;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                    display: none;
                    flex-direction: column;
                    overflow: hidden;
                    transition: transform 0.3s ease;
                }
                
                .chatbot-modal.active {
                    display: flex;
                    transform: translateY(0);
                }
                
                .chatbot-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 15px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: move;
                    user-select: none;
                    flex-shrink: 0;
                }
                
                .header-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .title-text {
                    display: flex;
                    flex-direction: column;
                }
                
                .main-title {
                    font-size: 14px;
                    font-weight: 600;
                }
                
                .sub-title {
                    font-size: 11px;
                    opacity: 0.8;
                }
                
                .chatbot-status {
                    width: 10px;
                    height: 10px;
                    background: #2ed573;
                    border-radius: 50%;
                    display: inline-block;
                    box-shadow: 0 0 0 rgba(46, 213, 115, 0.4);
                    animation: statusPulse 2s infinite;
                }
                
                @keyframes statusPulse {
                    0% {
                        box-shadow: 0 0 0 0 rgba(46, 213, 115, 0.4);
                    }
                    70% {
                        box-shadow: 0 0 0 10px rgba(46, 213, 115, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(46, 213, 115, 0);
                    }
                }
                
                .header-actions {
                    display: flex;
                    gap: 8px;
                }
                
                .header-btn {
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                
                .header-btn:hover {
                    background: rgba(255,255,255,0.3);
                }
                
                .chatbot-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 18px;
                    cursor: pointer;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                
                .chatbot-close:hover {
                    background: rgba(255,255,255,0.1);
                }
                
                .chatbot-messages {
                    flex: 1;
                    padding: 20px;
                    overflow-y: auto;
                    background: #f8f9fa;
                    scroll-behavior: smooth;
                }
                
                .message {
                    margin-bottom: 15px;
                    display: flex;
                    animation: messageAppear 0.3s ease;
                }
                
                @keyframes messageAppear {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .message.user {
                    justify-content: flex-end;
                }
                
                .message.bot {
                    justify-content: flex-start;
                }
                
                .message-content {
                    max-width: 85%;
                    padding: 12px 15px;
                    border-radius: 18px;
                    position: relative;
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                }
                
                .message.user .message-content {
                    background: #667eea;
                    color: white;
                    border-bottom-right-radius: 5px;
                }
                
                .message.bot .message-content {
                    background: white;
                    color: #333;
                    border: 1px solid #e0e0e0;
                    border-bottom-left-radius: 5px;
                }
                
                .message-time {
                    font-size: 11px;
                    color: #999;
                    text-align: right;
                    margin-top: 5px;
                    opacity: 0.8;
                }
                
                .typing-indicator {
                    padding: 15px 20px;
                    display: none;
                    align-items: center;
                    gap: 10px;
                    font-size: 14px;
                    color: #666;
                    background: #f8f9fa;
                    border-top: 1px solid #e0e0e0;
                }
                
                .typing-indicator.active {
                    display: flex;
                }
                
                .typing-dots {
                    display: flex;
                    gap: 4px;
                }
                
                .typing-dots span {
                    width: 8px;
                    height: 8px;
                    background: #667eea;
                    border-radius: 50%;
                    animation: typing 1.4s infinite;
                }
                
                .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
                .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
                
                @keyframes typing {
                    0%, 60%, 100% { transform: translateY(0); }
                    30% { transform: translateY(-5px); }
                }
                
                .quick-actions {
                    display: flex;
                    padding: 10px;
                    background: #f8f9fa;
                    border-top: 1px solid #e0e0e0;
                    gap: 5px;
                    flex-shrink: 0;
                    justify-content: center;
                }
                
                .quick-action {
                    flex: 1;
                    max-width: 200px;
                    padding: 12px 15px;
                    border: none;
                    background: white;
                    border-radius: 10px;
                    cursor: pointer;
                    font-size: 14px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                    color: #333;
                    border: 2px solid #667eea;
                }
                
                .quick-action:hover {
                    background: #667eea;
                    color: white;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
                }
                
                .quick-action i {
                    font-size: 20px;
                }
                
                .chatbot-input-container {
                    padding: 15px;
                    border-top: 1px solid #e0e0e0;
                    background: white;
                    flex-shrink: 0;
                }
                
                .input-wrapper {
                    display: flex;
                    gap: 10px;
                    margin-bottom: 5px;
                }
                
                .text-area-container {
                    flex: 1;
                    position: relative;
                    display: flex;
                    flex-direction: column;
                }
                
                .chatbot-input {
                    flex: 1;
                    padding: 12px 40px 12px 15px;
                    border: 2px solid #e0e0e0;
                    border-radius: 20px;
                    outline: none;
                    font-size: 14px;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    transition: all 0.3s;
                    resize: none;
                    min-height: 44px;
                    max-height: 200px;
                    overflow-y: auto;
                    line-height: 1.4;
                }
                
                .chatbot-input:focus {
                    border-color: #667eea;
                    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
                }
                
                .chatbot-input:disabled {
                    background: #f5f5f5;
                    cursor: not-allowed;
                }
                
                .textarea-controls {
                    position: absolute;
                    right: 10px;
                    bottom: 10px;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    background: white;
                    padding: 2px 5px;
                    border-radius: 10px;
                }
                
                .new-line-btn {
                    background: #f0f0f0;
                    border: none;
                    color: #666;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    transition: all 0.2s;
                }
                
                .new-line-btn:hover {
                    background: #667eea;
                    color: white;
                    transform: scale(1.1);
                }
                
                .chatbot-send {
                    width: 45px;
                    height: 45px;
                    border-radius: 50%;
                    background: #667eea;
                    border: none;
                    color: white;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                    align-self: flex-end;
                }
                
                .chatbot-send:hover {
                    background: #5a6fd8;
                    transform: scale(1.05);
                }
                
                .chatbot-send:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                    transform: none;
                }
                
                .input-hint {
                    font-size: 11px;
                    color: #999;
                    text-align: center;
                    opacity: 0.7;
                    margin-top: 5px;
                }
                
                .message-data {
                    margin-top: 10px;
                    border-top: 1px solid #eee;
                    padding-top: 10px;
                }
                
                .data-card {
                    background: white;
                    border: 1px solid #e0e0e0;
                    border-radius: 10px;
                    padding: 15px;
                    margin-top: 10px;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
                }
                
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 10px;
                    text-align: center;
                }
                
                .stat-item {
                    background: #f8f9fa;
                    padding: 10px;
                    border-radius: 8px;
                    transition: transform 0.2s;
                }
                
                .stat-value {
                    font-size: 18px;
                    font-weight: bold;
                    color: #667eea;
                }
                
                .stat-label {
                    font-size: 11px;
                    color: #666;
                    margin-top: 5px;
                }
                
                .pulse {
                    animation: pulse 1s infinite;
                }
                
                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }
                
                .student-list {
                    max-height: 200px;
                    overflow-y: auto;
                    margin: 10px 0;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border: 1px solid #e0e0e0;
                }
                
                .student-item {
                    padding: 8px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .student-item:last-child {
                    border-bottom: none;
                }
                
                .student-info {
                    flex: 1;
                }
                
                .student-name {
                    font-weight: 600;
                    color: #333;
                }
                
                .student-details {
                    font-size: 12px;
                    color: #666;
                }
                
                .error-message {
                    background: #f8d7da;
                    color: #721c24;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #f5c6cb;
                    margin: 10px 0;
                }
                
                .success-message {
                    background: #d4edda;
                    color: #155724;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #c3e6cb;
                    margin: 10px 0;
                }
                
                .warning-message {
                    background: #fff3cd;
                    color: #856404;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #ffeaa7;
                    margin: 10px 0;
                }
                
                .loading-spinner {
                    display: inline-block;
                    width: 20px;
                    height: 20px;
                    border: 2px solid #f3f3f3;
                    border-top: 2px solid #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    vertical-align: middle;
                    margin-right: 10px;
                }
                
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                .chatbot-messages::-webkit-scrollbar {
                    width: 6px;
                }
                
                .chatbot-messages::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                }
                
                .chatbot-messages::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 3px;
                }
                
                .chatbot-messages::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                .chatbot-input::-webkit-scrollbar {
                    width: 4px;
                }
                
                .chatbot-input::-webkit-scrollbar-track {
                    background: transparent;
                }
                
                .chatbot-input::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 2px;
                }
                
                @media (max-width: 768px) {
                    .chatbot-modal {
                        width: calc(100vw - 40px);
                        right: 20px;
                        bottom: 80px;
                    }
                    
                    .quick-actions {
                        padding: 10px 5px;
                    }
                    
                    .quick-action {
                        min-width: 150px;
                    }
                    
                    .textarea-controls {
                        right: 5px;
                        bottom: 5px;
                    }
                }
            </style>
        `;

        document.body.insertAdjacentHTML('beforeend', zeqHTML);
        
        this.elements = {
            chatbotContainer: document.getElementById('zeqAssistant'),
            chatbotModal: document.getElementById('chatbotModal'),
            chatbotButton: document.getElementById('chatbotButton'),
            closeButton: document.getElementById('closeChatbot'),
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendButton: document.getElementById('sendMessage'),
            newLineBtn: document.getElementById('newLineBtn'),
            typingIndicator: document.getElementById('typingIndicator'),
            typingText: document.getElementById('typingText'),
            quickActions: document.getElementById('quickActions'),
            clearChat: document.getElementById('clearChat'),
            refreshData: document.getElementById('refreshData'),
            notificationDot: document.getElementById('notificationDot'),
            notificationCount: document.getElementById('notificationCount'),
            updateIndicator: document.getElementById('updateIndicator'),
            chatbotStatus: document.getElementById('chatbotStatus'),
            inputHint: document.getElementById('inputHint')
        };
    }

   

    setupEventListeners() {
        const { 
            chatbotButton, closeButton, sendButton, chatInput, 
            quickActions, clearChat, refreshData, newLineBtn
        } = this.elements;

        chatbotButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleChatbot();
        });
        
        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeChatbot();
        });
        
        sendButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.sendMessage();
        });
        
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.stopPropagation();
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        chatInput.addEventListener('input', (e) => {
            this.autoResizeTextarea();
        });
        
        newLineBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.insertNewLine();
        });
        
        quickActions.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('.quick-action')) {
                const action = e.target.closest('.quick-action').getAttribute('data-action');
                this.handleQuickAction(action);
            }
        });

        clearChat.addEventListener('click', (e) => {
            e.stopPropagation();
            this.clearConversation();
        });

        refreshData.addEventListener('click', async (e) => {
            e.stopPropagation();
            await this.loadAllSystemData(true);
            // MODIFICACIÓN: El toast se quita automáticamente después de 3 segundos
            this.showToast('Datos actualizados correctamente', 'success', 3000);
        });
        
        this.setupDragAndDrop();
        
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.elements.chatbotContainer.contains(e.target)) {
                this.closeChatbot();
            }
        });

        this.elements.chatbotModal.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    autoResizeTextarea() {
        const textarea = this.elements.chatInput;
        textarea.style.height = 'auto';
        const newHeight = Math.min(textarea.scrollHeight, 200);
        textarea.style.height = newHeight + 'px';
    }

    insertNewLine() {
        const textarea = this.elements.chatInput;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        textarea.value = textarea.value.substring(0, start) + '\n' + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 1;
        
        this.autoResizeTextarea();
        textarea.focus();
    }

    setupGlobalEventListeners() {
        const originalSetItem = localStorage.setItem.bind(localStorage);
        const originalRemoveItem = localStorage.removeItem.bind(localStorage);
        
        localStorage.setItem = (key, value) => {
            originalSetItem(key, value);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        localStorage.removeItem = (key) => {
            originalRemoveItem(key);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(e.key);
                }, 100);
            }
        });
    }

    handleSystemChange(key) {
        const moduleMap = {
            'inventory_cursos': 'cursos',
            'inventory_estudiantes': 'estudiantes',
            'inventory_pagos': 'pagos',
            'inventory_calificaciones': 'calificaciones',
            'inventory_certificados': 'certificados',
            'inventory_plantillas_certificados': 'plantillasCertificados',
            'inventory_plantillas': 'plantillasCertificados',
            'inventory_asistencias_unidades': 'asistenciasUnidades',
            'inventory_inasistencias_estudiantes': 'asistenciasUnidades'
        };

        const module = moduleMap[key];
        if (module) {
            this.loadModuleData(module);
            
            if (!this.isOpen) {
                this.showNotification(`Nuevos datos en: ${this.getModuleDisplayName(module)}`);
            }
            
            this.elements.updateIndicator.style.display = 'block';
            setTimeout(() => {
                this.elements.updateIndicator.style.display = 'none';
            }, 5000);
        }
    }

    getModuleDisplayName(module) {
        const names = {
            'cursos': 'Cursos',
            'estudiantes': 'Estudiantes',
            'pagos': 'Pagos',
            'calificaciones': 'Calificaciones',
            'certificados': 'Certificados',
            'plantillasCertificados': 'Plantillas',
            'asistenciasUnidades': 'Asistencias por Unidad'
        };
        return names[module] || module;
    }

    loadModuleData(moduleName) {
        try {
            let storageKey = `inventory_${moduleName}`;
            
            if (moduleName === 'asistenciasUnidades') {
                let encrypted = localStorage.getItem('inventory_asistencias_unidades');
                
                if (!encrypted) {
                    encrypted = localStorage.getItem('inventory_inasistencias_estudiantes');
                }
                
                if (encrypted) {
                    let decrypted;
                    if (typeof CryptoJS !== 'undefined') {
                        decrypted = this.decryptData(encrypted);
                    } else {
                        decrypted = encrypted;
                    }
                    
                    try {
                        const parsed = JSON.parse(decrypted);
                        this.systemData[moduleName] = Array.isArray(parsed) ? this.transformarViejasAsistencias(parsed) : [];
                    } catch (parseError) {
                        console.error('Error parseando asistencias:', parseError);
                        this.systemData[moduleName] = [];
                    }
                } else {
                    this.systemData[moduleName] = [];
                }
                return;
            }
            
            if (moduleName === 'plantillasCertificados') {
                if (!localStorage.getItem(storageKey)) {
                    storageKey = 'inventory_plantillas';
                }
            }
            
            const encrypted = localStorage.getItem(storageKey);
            if (encrypted) {
                let decrypted;
                if (typeof CryptoJS !== 'undefined') {
                    decrypted = this.decryptData(encrypted);
                } else {
                    decrypted = encrypted;
                }
                
                try {
                    const parsed = JSON.parse(decrypted);
                    this.systemData[moduleName] = Array.isArray(parsed) ? parsed : [];
                } catch (parseError) {
                    console.error(`Error parseando ${moduleName}:`, parseError);
                    this.systemData[moduleName] = [];
                }
            } else {
                this.systemData[moduleName] = [];
            }
        } catch (error) {
            console.error(`Error cargando ${moduleName}:`, error);
            this.systemData[moduleName] = [];
        }
    }

    transformarViejasAsistencias(viejasAsistencias) {
        if (!Array.isArray(viejasAsistencias)) return [];
        
        return viejasAsistencias.map(asistencia => {
            return {
                id: asistencia.id || Date.now() + Math.random(),
                cursoId: asistencia.cursoId,
                unidadId: asistencia.unidadId,
                estudianteId: asistencia.estudianteId,
                fecha: asistencia.fecha || new Date().toISOString().split('T')[0],
                asistio: asistencia.asistio !== undefined ? asistencia.asistio : true,
                justificacion: asistencia.justificacion || '',
                tipo: 'unidad'
            };
        });
    }

    async loadAllSystemData(forceRefresh = false) {
        const loadingMessage = this.isOpen ? 
            this.addMessage('🔄 Actualizando datos del sistema...', 'bot') : null;
        
        const modules = Object.keys(this.systemData);
        let loadedCount = 0;
        
        for (const module of modules) {
            try {
                this.loadModuleData(module);
                loadedCount++;
                
                if (loadingMessage && this.isOpen) {
                    const progress = Math.round((loadedCount / modules.length) * 100);
                    this.updateLoadingMessage(loadingMessage, 
                        `🔄 Actualizando datos (${progress}%)...`);
                }
                
                await new Promise(resolve => setTimeout(resolve, 50));
            } catch (error) {
                console.error(`Error cargando ${module}:`, error);
            }
        }
        
        this.updateDataHash();
        
        if (forceRefresh && this.isOpen) {
            this.showToast(`Datos actualizados: ${loadedCount}/${modules.length} módulos`, 'success', 3000);
        }
        
        return loadedCount;
    }

    updateDataHash() {
        try {
            const dataString = JSON.stringify(this.systemData);
            this.lastDataHash = this.hashString(dataString);
        } catch (error) {
            console.error('Error actualizando hash de datos:', error);
        }
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    }

    checkForUpdates() {
        try {
            const currentHash = this.hashString(JSON.stringify(this.systemData));
            if (currentHash !== this.lastDataHash) {
                this.loadAllSystemData();
                this.lastDataHash = currentHash;
            }
        } catch (error) {
            console.error('Error verificando actualizaciones:', error);
        }
    }

    startRealTimeMonitoring() {
        setInterval(() => {
            this.checkForUpdates();
        }, 15000);
        
        window.addEventListener('focus', () => {
            this.checkForUpdates();
        });
    }

    analyzeIntentWithNLP(userMessage) {
        const message = userMessage.toLowerCase().trim();
        
        const directCommand = this.checkDirectCommands(message);
        if (directCommand) {
            return directCommand;
        }
        
        const intents = this.getIntentsConfig();
        let bestIntent = { 
            type: 'unknown', 
            confidence: 0, 
            entities: {},
            rawMessage: message
        };
        
        intents.forEach(intent => {
            const confidence = this.calculateIntentConfidence(message, intent);
            
            if (confidence > bestIntent.confidence) {
                bestIntent = {
                    type: intent.type,
                    confidence: confidence,
                    entities: this.extractEntities(message, intent.entities),
                    rawMessage: message
                };
            }
        });
        
        if (bestIntent.confidence < 0.3) {
            bestIntent.type = 'general_query';
            bestIntent.confidence = 1.0;
        }
        
        return bestIntent;
    }

    checkDirectCommands(message) {
        const commands = {
            'help': { type: 'help', confidence: 1.0, entities: {} },
            'ayuda': { type: 'help', confidence: 1.0, entities: {} },
            'comandos': { type: 'help', confidence: 1.0, entities: {} },
            '/ayuda': { type: 'help', confidence: 1.0, entities: {} },
            '/help': { type: 'help', confidence: 1.0, entities: {} },
            'estadísticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'estadisticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'limpiar': { type: 'clear_chat', confidence: 1.0, entities: {} },
            'actualizar': { type: 'refresh_data', confidence: 1.0, entities: {} },
            'certificados': { type: 'certificados_automaticos', confidence: 1.0, entities: {} },
            'curso(': { type: 'curso_detalle', confidence: 1.0, entities: {} }
        };
        
        const normalizedMessage = message.toLowerCase().trim();
        for (const [command, intent] of Object.entries(commands)) {
            if (normalizedMessage === command || normalizedMessage.includes(`/${command}`)) {
                return { ...intent, rawMessage: normalizedMessage };
            }
        }
        
        return null;
    }

    getIntentsConfig() {
        return [
            {
                type: 'curso_detalle',
                keywords: ['curso(', 'curso (', 'información del curso', 'detalles del curso'],
                patterns: [
                    /curso\(([^)]+)\)/i,
                    /curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /detalles\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /información\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'estudiante_perfil_completo',
                keywords: ['perfil completo', 'información completa', 'todos los datos'],
                patterns: [
                    /perfil\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /ficha\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 1
            },
            {
                type: 'estudiante_busqueda',
                keywords: ['estudiante', 'alumno', 'buscar estudiante'],
                patterns: [
                    /(?:estudiante|alumno)\s+(?:llamad[oa]?\s+)?([a-záéíóúñ\s]{3,})/i,
                    /buscar\s+(?:estudiante|alumno)\s+([a-záéíóúñ\s]{3,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estudiante_busqueda_multiple',
                keywords: ['estudiantes', 'alumnos', 'todos los estudiantes'],
                patterns: [
                    /estudiantes\s+(?:de|del)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i,
                    /alumnos\s+(?:de|del)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i
                ],
                entities: ['curso', 'estado'],
                priority: 2
            },
            {
                type: 'curso_estudiantes',
                keywords: ['estudiantes del curso', 'alumnos del curso', 'curso'],
                patterns: [
                    /curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /estudiantes\s+(?:de|del)?\s+curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'pagos_estudiante',
                keywords: ['pagos de', 'historial de pagos'],
                patterns: [
                    /pagos\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /historial\s+(?:de\s+)?pagos\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'pagos_pendientes',
                keywords: ['pagos pendientes', 'deudas', 'quien debe'],
                patterns: [
                    /pagos?\s+pendientes/i,
                    /(?:quién|quiénes)\s+(?:debe|deben)/i,
                    /deudas?\s+(?:pendientes|por\s+pagar)?/i,
                    /deudas?\s+(?:de|del|por)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'asistencias_estudiante',
                keywords: ['asistencias de', 'inasistencias de', 'asistencia de', 'asistio', 'inasistio'],
                patterns: [
                    /asistencias?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /inasistencias?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /asistencia\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /(?:asistió|asistio|no asistió|no asistio)\s+(?:el\s+)?([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'calificaciones_estudiante',
                keywords: ['calificaciones de', 'notas de'],
                patterns: [
                    /calificaciones?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /notas?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estadisticas_generales',
                keywords: ['estadísticas', 'resumen', 'total de'],
                patterns: [
                    /estadísticas?\s+(?:generales|del\s+sistema)?/i,
                    /resumen\s+(?:general|del\s+sistema)?/i
                ],
                entities: [],
                priority: 1
            },
            {
                type: 'certificados_por_curso',
                keywords: ['certificado del curso', 'certificados por curso'],
                patterns: [
                    /certificado\s+(?:del|de)\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /hazme\s+certificado\s+(?:del|de)\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /certificados\s+(?:del|de|para)\s+curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso', 'plantilla'],
                priority: 1
            },
            {
                type: 'certificados_automaticos',
                keywords: ['certificado', 'certificados', 'generar certificado'],
                patterns: [
                    /(\d+)\s*certificados?\s+(?:con|de)?\s*(?:la\s+)?plantilla\s+([a-záéíóúñ0-9\s]+)/i,
                    /generar\s+(\d+)\s*certificados?/i,
                    /hazme\s+(\d+)\s*certificados?/i
                ],
                entities: ['cantidad', 'plantilla'],
                priority: 1
            },
            {
                type: 'asistencias_curso',
                keywords: ['asistencias del curso', 'inasistencias del curso', 'asistencia del curso', 'curso', 'unidad'],
                patterns: [
                    /asistencias?\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /inasistencias?\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /asistencia\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /(?:control\s+de\s+)?asistencias?\s+(?:por\s+)?unidad\s+(?:del\s+)?curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            }
        ].sort((a, b) => b.priority - a.priority);
    }

    calculateIntentConfidence(message, intent) {
        let confidence = 0;
        
        intent.keywords.forEach(keyword => {
            if (message.includes(keyword)) {
                confidence += 0.4;
            }
        });
        
        intent.patterns.forEach(pattern => {
            if (pattern.test(message)) {
                confidence += 0.5;
            }
        });
        
        if (message.split(' ').length < 2 && confidence < 0.5) {
            confidence *= 0.5;
        }
        
        return Math.min(confidence, 1);
    }

    extractEntities(message, entityTypes) {
        const entities = {};
        
        entityTypes.forEach(entityType => {
            switch(entityType) {
                case 'nombre_completo':
                    const nombreMatches = [
                        ...message.matchAll(/(?:de|del|estudiante|alumno|llamado)\s+([a-záéíóúñ\s]{3,})/gi),
                        ...message.matchAll(/información\s+(?:de|del)?\s*([a-záéíóúñ\s]{3,})/gi)
                    ];
                    
                    if (nombreMatches.length > 0) {
                        let bestMatch = '';
                        nombreMatches.forEach(match => {
                            if (match[1].trim().length > bestMatch.length) {
                                bestMatch = match[1].trim();
                            }
                        });
                        entities.nombre = this.normalizeName(bestMatch);
                    }
                    break;
                    
                case 'curso':
                    let cursoMatch = message.match(/curso\(([^)]+)\)/i);
                    if (!cursoMatch) {
                        cursoMatch = message.match(/curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (!cursoMatch) {
                        cursoMatch = message.match(/de\s+curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (cursoMatch) {
                        entities.curso = cursoMatch[1].trim();
                    } else {
                        const palabras = message.split(' ');
                        if (palabras.length >= 2) {
                            const posiblesCursos = palabras.slice(-2).join(' ');
                            if (posiblesCursos.length > 3) {
                                entities.curso = posiblesCursos;
                            }
                        }
                    }
                    break;
                    
                case 'estado':
                    if (message.includes('activo')) {
                        entities.estado = 'activo';
                    } else if (message.includes('inactivo')) {
                        entities.estado = 'inactivo';
                    }
                    break;
                    
                case 'cantidad':
                    const cantidadMatch = message.match(/(\d+)\s*certificados?/i);
                    if (cantidadMatch) {
                        entities.cantidad = parseInt(cantidadMatch[1]);
                    }
                    break;
                    
                case 'plantilla':
                    const plantillaMatch1 = message.match(/plantilla\s+([a-záéíóúñ0-9\s]+)/i);
                    const plantillaMatch2 = message.match(/usando\s+plantilla\s+([a-záéíóúñ0-9\s]+)/i);
                    
                    if (plantillaMatch1) {
                        entities.plantilla = plantillaMatch1[1].trim();
                    } else if (plantillaMatch2) {
                        entities.plantilla = plantillaMatch2[1].trim();
                    }
                    break;
            }
        });
        
        return entities;
    }

    normalizeName(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .filter(word => word.length > 0)
            .join(' ')
            .trim()
            .replace(/\s+/g, ' ');
    }

    async analyzeAndRespond(userMessage) {
        if (this.currentProcessing) {
            this.currentProcessing.cancel = true;
        }
        
        const processingId = Date.now();
        this.currentProcessing = { id: processingId, cancel: false };
        
        try {
            await this.loadAllSystemData();
            
            if (this.isEsperandoOpcionFinal) {
                return await this.procesarOpcionFinal(userMessage);
            }
            
            if (this.isEsperandoRespuestaCertificado && this.certificadosContexto) {
                return await this.procesarRespuestaCertificado(userMessage);
            }
            
            const intent = this.analyzeIntentWithNLP(userMessage);
            this.elements.typingText.textContent = this.getTypingMessage(intent.type);
            
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            let response;
            
            switch(intent.type) {
                case 'curso_detalle':
                    response = await this.handleCursoDetalle(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_perfil_completo':
                    response = await this.handlePerfilCompleto(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda':
                    response = await this.handleBusquedaEstudiante(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda_multiple':
                    response = await this.handleBusquedaEstudiantesMultiple(intent.entities);
                    break;
                case 'curso_estudiantes':
                    response = await this.handleEstudiantesPorCurso(intent.entities);
                    break;
                case 'pagos_estudiante':
                    response = await this.handlePagosEstudiante(intent.entities);
                    break;
                case 'pagos_pendientes':
                    if (intent.entities && intent.entities.curso) {
                        response = await this.handleDeudasPorCurso(intent.entities.curso);
                    } else {
                        response = await this.handlePagosPendientes();
                    }
                    break;
                case 'asistencias_estudiante':
                    response = await this.handleAsistenciasEstudiante(intent.entities);
                    break;
                case 'calificaciones_estudiante':
                    response = await this.handleCalificacionesEstudiante(intent.entities);
                    break;
                case 'asistencias_curso':
                    response = await this.handleAsistenciasCurso(intent.entities);
                    break;
                case 'estadisticas_generales':
                    response = await this.handleEstadisticasGenerales();
                    break;
                case 'certificados_automaticos':
                    response = await this.handleCertificadosAutomaticos(intent.entities, intent.rawMessage);
                    break;
                case 'certificados_por_curso':
                    response = await this.handleCertificadosPorCurso(intent.entities, intent.rawMessage);
                    break;
                case 'help':
                    response = this.handleHelpCommand();
                    break;
                case 'clear_chat':
                    response = this.handleClearChat();
                    break;
                case 'refresh_data':
                    response = await this.handleRefreshData();
                    break;
                default:
                    response = await this.handleGeneralQuery(userMessage);
            }
            
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            return response;
            
        } catch (error) {
            console.error('Error procesando consulta:', error);
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `⚠️ **Error procesando tu consulta**\n\nLo siento, ocurrió un error. Por favor, inténtalo de nuevo.\n\nDetalles: ${error.message}`,
                data: { type: 'error', error: error.message }
            };
        } finally {
            if (this.currentProcessing.id === processingId) {
                this.currentProcessing = null;
            }
        }
    }

    getTypingMessage(intentType) {
        const messages = {
            'curso_detalle': '📚 Analizando detalles del curso...',
            'estudiante_perfil_completo': '📋 Obteniendo perfil completo...',
            'estudiante_busqueda': '🔍 Buscando estudiante...',
            'estudiante_busqueda_multiple': '👥 Buscando estudiantes...',
            'curso_estudiantes': '📚 Consultando estudiantes del curso...',
            'pagos_estudiante': '💰 Revisando pagos...',
            'pagos_pendientes': '📊 Analizando pagos pendientes...',
            'asistencias_estudiante': '📅 Consultando asistencias por unidad...',
            'asistencias_curso': '📊 Analizando asistencias del curso...',
            'calificaciones_estudiante': '🎓 Revisando calificaciones...',
            'estadisticas_generales': '📈 Generando estadísticas...',
            'certificados_automaticos': '📄 Procesando certificados...',
            'certificados_por_curso': '📄 Generando certificados por curso...',
            'help': 'ℹ️ Preparando ayuda...',
            'general_query': '🤔 Analizando tu pregunta...',
            'unknown': '⚡ Procesando tu consulta...'
        };
        
        return messages[intentType] || messages['unknown'];
    }

    async handleCursoDetalle(entities, rawMessage) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver información detallada?**\n\nUsa: **curso(nombre)**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "curso(Programación)"\n• "curso Matemáticas Avanzadas"\n• "detalles del curso de Inglés"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase()) ||
            entities.curso.toLowerCase().includes(c.nombre.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        return await this.mostrarDetallesCurso(curso);
    }

    async mostrarDetallesCurso(curso) {
        try {
            const instructor = this.systemData.instructores.find(inst => 
                inst.cursoId === curso.id || inst.id === curso.instructorId
            );
            
            const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
            const pagosCurso = this.systemData.pagos.filter(p => 
                estudiantesCurso.some(est => est.id === p.estudianteId)
            );
            
            const pagosCompletados = pagosCurso.filter(p => p.estado === 'pagado');
            const pagosPendientes = pagosCurso.filter(p => p.estado !== 'pagado');
            const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            const totalPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            const potencialTotal = totalRecaudado + totalPendiente;
            
            const calificacionesCurso = this.systemData.calificaciones.filter(c => 
                estudiantesCurso.some(est => est.id === c.estudianteId)
            );
            
            const asistenciasUnidadesCurso = this.getAsistenciasPorUnidadCurso(curso.id, estudiantesCurso);
            
            let promedioCalificaciones = 0;
            let tasaAprobacion = 0;
            
            if (calificacionesCurso.length > 0) {
                promedioCalificaciones = calificacionesCurso.reduce((sum, c) => 
                    sum + (parseFloat(c.nota) || 0), 0) / calificacionesCurso.length;
                const aprobados = calificacionesCurso.filter(c => (parseFloat(c.nota) || 0) >= 10).length;
                tasaAprobacion = (aprobados / calificacionesCurso.length) * 100;
            }
            
            const estadisticasAsistencia = this.calcularEstadisticasAsistenciaPorUnidad(
                asistenciasUnidadesCurso,
                curso.unidades || []
            );
            
            const analisisRendimiento = this.analizarRendimientoCurso(
                estudiantesCurso, 
                calificacionesCurso, 
                asistenciasUnidadesCurso,
                pagosCurso,
                estadisticasAsistencia
            );
            
            const unidadesCurso = curso.unidades || [];
            
            let respuesta = `📚 **INFORMACIÓN DETALLADA DEL CURSO**\n\n`;
            respuesta += `🏷️ **Nombre:** ${curso.nombre}\n`;
            respuesta += `⏱️ **Duración:** ${curso.duracion || 'No especificada'}\n`;
            respuesta += `🏷️ **Categoría:** ${curso.categoria || 'No especificada'}\n`;
            respuesta += `📊 **Tipo:** ${curso.tipo || 'regular'}\n`;
            respuesta += `💰 **Precio:** $${curso.precio || 0}\n`;
            
            if (curso.tipo === 'personalizado') {
                respuesta += `\n🎯 **INFORMACIÓN PERSONALIZADA:**\n`;
                if (curso.fechaInicio) respuesta += `• **Fecha inicio:** ${curso.fechaInicio}\n`;
                if (curso.fechaFin) respuesta += `• **Fecha fin:** ${curso.fechaFin}\n`;
                if (curso.cliente) respuesta += `• **Cliente:** ${curso.cliente}\n`;
                if (curso.tipoCliente) respuesta += `• **Tipo cliente:** ${curso.tipoCliente}\n`;
                if (curso.numeroParticipantes) respuesta += `• **Participantes:** ${curso.numeroParticipantes}\n`;
                if (curso.grupoDestinatario) respuesta += `• **Destinatarios:** ${curso.grupoDestinatario}\n`;
            }
            
            respuesta += `\n👨‍🏫 **INSTRUCTOR:**\n`;
            if (instructor) {
                respuesta += `• **Nombre:** ${instructor.nombre || 'No especificado'}\n`;
                respuesta += `• **Email:** ${instructor.email || 'No especificado'}\n`;
                respuesta += `• **Teléfono:** ${instructor.telefono || 'No especificado'}\n`;
                respuesta += `• **Especialidad:** ${instructor.especialidad || 'No especificada'}\n`;
                respuesta += `• **Estado:** ${instructor.estado || 'No especificado'}\n`;
            } else {
                respuesta += `• **Instructor:** ${curso.instructor || 'No asignado'}\n`;
            }
            
            respuesta += `\n📊 **ESTADÍSTICAS DEL CURSO:**\n`;
            respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
            respuesta += `• **Estudiantes activos:** ${estudiantesCurso.filter(e => e.activo).length}\n`;
            respuesta += `• **Calificaciones registradas:** ${calificacionesCurso.length}\n`;
            respuesta += `• **Unidades del curso:** ${unidadesCurso.length}\n`;
            
            respuesta += `\n💰 **ANÁLISIS FINANCIERO:**\n`;
            respuesta += `• **Total recaudado:** $${totalRecaudado.toFixed(2)}\n`;
            respuesta += `• **Total pendiente:** $${totalPendiente.toFixed(2)}\n`;
            respuesta += `• **Potencial total:** $${potencialTotal.toFixed(2)}\n`;
            respuesta += `• **Tasa de cobro:** ${((totalRecaudado / (totalRecaudado + totalPendiente || 1)) * 100).toFixed(1)}%\n`;
            
            respuesta += `\n📈 **RENDIMIENTO ACADÉMICO:**\n`;
            respuesta += `• **Promedio calificaciones:** ${promedioCalificaciones.toFixed(2)}/20\n`;
            respuesta += `• **Tasa de aprobación:** ${tasaAprobacion.toFixed(1)}%\n`;
            
            if (estadisticasAsistencia.unidadesConDatos > 0) {
                respuesta += `\n📅 **ASISTENCIA POR UNIDAD:**\n`;
                respuesta += `• **Unidades con registro:** ${estadisticasAsistencia.unidadesConDatos}/${unidadesCurso.length}\n`;
                respuesta += `• **Asistencia promedio:** ${estadisticasAsistencia.asistenciaPromedio}%\n`;
                respuesta += `• **Inasistencia promedio:** ${estadisticasAsistencia.inasistenciaPromedio}%\n`;
                
                if (estadisticasAsistencia.unidades.length > 0) {
                    respuesta += `\n📊 **DETALLE POR UNIDAD:**\n`;
                    estadisticasAsistencia.unidades.forEach((unidad, index) => {
                        if (index < 5) {
                            respuesta += `${index + 1}. **${unidad.nombre}**: ${unidad.asistencia}% asistencia\n`;
                        }
                    });
                    if (estadisticasAsistencia.unidades.length > 5) {
                        respuesta += `... y ${estadisticasAsistencia.unidades.length - 5} unidades más\n`;
                    }
                }
            }
            
            respuesta += `\n🎯 **ANÁLISIS DE RENDIMIENTO:**\n`;
            respuesta += `• ${analisisRendimiento.rendimientoGeneral}\n`;
            respuesta += `• ${analisisRendimiento.asistencia}\n`;
            respuesta += `• ${analisisRendimiento.financiero}\n`;
            
            if (unidadesCurso.length > 0) {
                respuesta += `\n📖 **UNIDADES DEL CURSO:**\n`;
                unidadesCurso.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                    respuesta += `   📝 ${unidad.descripcion || 'Sin descripción'}\n`;
                    respuesta += `   ⏱️ ${unidad.duracion || 'Sin duración'}\n`;
                    
                    const unidadStats = estadisticasAsistencia.unidades.find(u => u.id === unidad.id);
                    if (unidadStats) {
                        respuesta += `   📊 Asistencia: ${unidadStats.asistencia}%\n`;
                    }
                });
            }
            
            respuesta += `\n👥 **ESTUDIANTES DESTACADOS:**\n`;
            if (estudiantesCurso.length > 0) {
                const estudiantesDestacados = estudiantesCurso.map(est => {
                    const califEstudiante = calificacionesCurso.filter(c => c.estudianteId === est.id);
                    const promedioEst = califEstudiante.length > 0 ? 
                        (califEstudiante.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / califEstudiante.length) : 0;
                    
                    const asistenciaEst = this.calcularAsistenciaEstudiante(est.id, curso.id);
                    
                    return {
                        estudiante: est,
                        promedio: promedioEst,
                        asistencia: asistenciaEst.asistenciaPorcentaje,
                        nombre: this.formatearNombreCompleto(est)
                    };
                }).filter(e => e.promedio > 0)
                  .sort((a, b) => b.promedio - a.promedio)
                  .slice(0, 3);
                
                if (estudiantesDestacados.length > 0) {
                    estudiantesDestacados.forEach((est, i) => {
                        respuesta += `${i+1}. **${est.nombre}** - Promedio: ${est.promedio.toFixed(2)}/20 - Asistencia: ${est.asistencia}%\n`;
                    });
                } else {
                    respuesta += `No hay calificaciones registradas aún.\n`;
                }
            } else {
                respuesta += `No hay estudiantes inscritos en este curso.\n`;
            }
            
            respuesta += `\n💡 **RECOMENDACIONES:**\n`;
            respuesta += `• ${analisisRendimiento.recomendaciones.join('\n• ')}`;
            
            return {
                text: respuesta,
                data: {
                    type: 'curso_detalle',
                    curso: curso,
                    instructor: instructor,
                    unidades: unidadesCurso,
                    estadisticas: {
                        estudiantes: estudiantesCurso.length,
                        activos: estudiantesCurso.filter(e => e.activo).length,
                        recaudado: totalRecaudado,
                        pendiente: totalPendiente,
                        potencial: potencialTotal,
                        promedioCalificaciones: promedioCalificaciones,
                        tasaAprobacion: tasaAprobacion,
                        estadisticasAsistencia: estadisticasAsistencia
                    },
                    analisis: analisisRendimiento
                }
            };
            
        } catch (error) {
            console.error('Error mostrando detalles del curso:', error);
            return {
                text: `⚠️ **Error obteniendo detalles del curso**\n\nNo pude obtener la información completa del curso.`,
                data: null
            };
        }
    }

    getAsistenciasPorUnidadCurso(cursoId, estudiantesCurso) {
        const asistencias = this.systemData.asistenciasUnidades || [];
        const asistenciasCurso = asistencias.filter(a => 
            a.cursoId === cursoId && 
            estudiantesCurso.some(e => e.id === a.estudianteId)
        );
        
        return asistenciasCurso;
    }

    calcularEstadisticasAsistenciaPorUnidad(asistenciasCurso, unidadesCurso) {
        const resultado = {
            unidades: [],
            asistenciaPromedio: 0,
            inasistenciaPromedio: 0,
            unidadesConDatos: 0,
            totalUnidades: unidadesCurso.length
        };
        
        if (unidadesCurso.length === 0 || asistenciasCurso.length === 0) {
            return resultado;
        }
        
        const asistenciasPorUnidad = {};
        
        unidadesCurso.forEach(unidad => {
            const asistenciasUnidad = asistenciasCurso.filter(a => a.unidadId === unidad.id);
            
            if (asistenciasUnidad.length > 0) {
                const asistio = asistenciasUnidad.filter(a => a.asistio === true).length;
                const total = asistenciasUnidad.length;
                const porcentajeAsistencia = (asistio / total) * 100;
                
                asistenciasPorUnidad[unidad.id] = {
                    id: unidad.id,
                    nombre: unidad.nombre,
                    asistio: asistio,
                    noAsistio: total - asistio,
                    total: total,
                    asistencia: porcentajeAsistencia.toFixed(1)
                };
            }
        });
        
        const unidadesConDatos = Object.keys(asistenciasPorUnidad).length;
        let sumaAsistencia = 0;
        let sumaInasistencia = 0;
        
        Object.values(asistenciasPorUnidad).forEach(unidad => {
            sumaAsistencia += parseFloat(unidad.asistencia);
            sumaInasistencia += (100 - parseFloat(unidad.asistencia));
            
            resultado.unidades.push({
                id: unidad.id,
                nombre: unidad.nombre,
                asistio: unidad.asistio,
                noAsistio: unidad.noAsistio,
                total: unidad.total,
                asistencia: unidad.asistencia
            });
        });
        
        if (unidadesConDatos > 0) {
            resultado.asistenciaPromedio = (sumaAsistencia / unidadesConDatos).toFixed(1);
            resultado.inasistenciaPromedio = (sumaInasistencia / unidadesConDatos).toFixed(1);
            resultado.unidadesConDatos = unidadesConDatos;
        }
        
        return resultado;
    }

    calcularAsistenciaEstudiante(estudianteId, cursoId) {
        const curso = this.systemData.cursos.find(c => c.id === cursoId);
        if (!curso) return { asistenciaPorcentaje: 0, totalUnidades: 0, asistio: 0 };
        
        const unidades = curso.unidades || [];
        const asistencias = this.systemData.asistenciasUnidades || [];
        
        const asistenciasEstudiante = asistencias.filter(a => 
            a.estudianteId === estudianteId && a.cursoId === cursoId
        );
        
        if (unidades.length === 0) {
            return { asistenciaPorcentaje: 0, totalUnidades: 0, asistio: 0 };
        }
        
        const asistio = asistenciasEstudiante.filter(a => a.asistio === true).length;
        const asistenciaPorcentaje = (asistio / unidades.length) * 100;
        
        return {
            asistenciaPorcentaje: asistenciaPorcentaje.toFixed(1),
            totalUnidades: unidades.length,
            asistio: asistio,
            noAsistio: unidades.length - asistio
        };
    }

    analizarRendimientoCurso(estudiantes, calificaciones, asistenciasUnidades, pagos, estadisticasAsistencia) {
        const analisis = {
            rendimientoGeneral: '',
            asistencia: '',
            financiero: '',
            recomendaciones: []
        };
        
        if (estudiantes.length === 0) {
            analisis.rendimientoGeneral = "No hay estudiantes inscritos en el curso.";
            analisis.recomendaciones.push("Inscribir más estudiantes al curso");
            return analisis;
        }
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        const tasaActividad = (estudiantesActivos / estudiantes.length) * 100;
        
        let promedioCalificaciones = 0;
        if (calificaciones.length > 0) {
            promedioCalificaciones = calificaciones.reduce((sum, c) => 
                sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length;
        }
        
        const pagosCompletados = pagos.filter(p => p.estado === 'pagado');
        const tasaCobro = (pagosCompletados.length / (pagos.length || 1)) * 100;
        
        if (promedioCalificaciones >= 16) {
            analisis.rendimientoGeneral = "✅ **Excelente rendimiento académico** - Los estudiantes están obteniendo calificaciones sobresalientes.";
        } else if (promedioCalificaciones >= 10) {
            analisis.rendimientoGeneral = "⚠️ **Rendimiento satisfactorio** - Los estudiantes están aprobando pero podrían mejorar.";
        } else {
            analisis.rendimientoGeneral = "❌ **Rendimiento bajo** - Necesita atención inmediata en el área académica.";
            analisis.recomendaciones.push("Implementar tutorías de refuerzo");
        }
        
        const asistenciaPromedio = parseFloat(estadisticasAsistencia.asistenciaPromedio) || 0;
        if (asistenciaPromedio > 0) {
            if (asistenciaPromedio >= 80) {
                analisis.asistencia = "✅ **Excelente asistencia por unidad** - Los estudiantes asisten regularmente a todas las unidades.";
            } else if (asistenciaPromedio >= 60) {
                analisis.asistencia = "⚠️ **Asistencia regular por unidad** - Se necesita mejorar la asistencia en algunas unidades.";
                analisis.recomendaciones.push("Reforzar seguimiento de asistencia por unidad");
            } else {
                analisis.asistencia = "❌ **Baja asistencia por unidad** - Problemas significativos de asistencia en múltiples unidades.";
                analisis.recomendaciones.push("Implementar sistema de seguimiento de asistencia por unidad");
            }
        } else {
            analisis.asistencia = "📝 **Sin datos de asistencia por unidad** - No hay registros de asistencia por unidad.";
            analisis.recomendaciones.push("Registrar asistencias por unidad del curso");
        }
        
        if (tasaCobro >= 90) {
            analisis.financiero = "✅ **Excelente situación financiera** - Altas tasas de cobro y buena gestión de pagos.";
        } else if (tasaCobro >= 70) {
            analisis.financiero = "⚠️ **Situación financiera regular** - Necesita mejorar el seguimiento de pagos pendientes.";
            analisis.recomendaciones.push("Implementar recordatorios automáticos de pagos");
        } else {
            analisis.financiero = "❌ **Problemas financieros** - Baja tasa de cobro que afecta la sostenibilidad del curso.";
            analisis.recomendaciones.push("Revisar políticas de pago y realizar seguimiento personalizado");
        }
        
        if (tasaActividad < 80) {
            analisis.recomendaciones.push("Aumentar actividades para mantener estudiantes activos");
        }
        
        if (calificaciones.length < estudiantes.length) {
            analisis.recomendaciones.push("Completar el registro de calificaciones de todos los estudiantes");
        }
        
        if (estadisticasAsistencia.unidadesConDatos < estadisticasAsistencia.totalUnidades) {
            analisis.recomendaciones.push("Completar registro de asistencia en todas las unidades del curso");
        }
        
        if (analisis.recomendaciones.length === 0) {
            analisis.recomendaciones.push("Mantener el buen trabajo y continuar monitoreando el progreso");
        }
        
        return analisis;
    }

    async handleAsistenciasCurso(entities) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📊 **¿De qué curso quieres ver las asistencias por unidad?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "asistencias del curso de **programación**"\n• "inasistencias del curso **matemáticas**"\n• "control de asistencias por unidad del curso **inglés**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        return await this.mostrarAsistenciasCurso(curso);
    }

    async mostrarAsistenciasCurso(curso) {
        try {
            const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
            const unidades = curso.unidades || [];
            const asistenciasUnidades = this.systemData.asistenciasUnidades || [];
            
            if (estudiantesCurso.length === 0) {
                return {
                    text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo hay asistencias para mostrar.`,
                    data: null
                };
            }
            
            if (unidades.length === 0) {
                return {
                    text: `📚 **Curso: ${curso.nombre}**\n\n📖 **No hay unidades definidas**\n\nPrimero debes definir las unidades del curso para registrar asistencias.`,
                    data: null
                };
            }
            
            const estadisticas = this.calcularEstadisticasAsistenciaPorUnidad(
                asistenciasUnidades.filter(a => a.cursoId === curso.id),
                unidades
            );
            
            const estudiantesConAsistencia = estudiantesCurso.map(est => {
                const asistencia = this.calcularAsistenciaEstudiante(est.id, curso.id);
                return {
                    estudiante: est,
                    asistencia: asistencia,
                    nombre: this.formatearNombreCompleto(est)
                };
            }).filter(e => e.asistencia.totalUnidades > 0)
              .sort((a, b) => a.asistencia.asistenciaPorcentaje - b.asistencia.asistenciaPorcentaje);
            
            let respuesta = `📊 **ASISTENCIAS POR UNIDAD - ${curso.nombre.toUpperCase()}**\n\n`;
            
            respuesta += `📈 **ESTADÍSTICAS GENERALES:**\n`;
            respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
            respuesta += `• **Total unidades:** ${unidades.length}\n`;
            respuesta += `• **Unidades con registro:** ${estadisticas.unidadesConDatos}/${unidades.length}\n`;
            respuesta += `• **Asistencia promedio:** ${estadisticas.asistenciaPromedio}%\n`;
            respuesta += `• **Inasistencia promedio:** ${estadisticas.inasistenciaPromedio}%\n\n`;
            
            if (estadisticas.unidades.length > 0) {
                respuesta += `📖 **ASISTENCIA POR UNIDAD:**\n`;
                
                estadisticas.unidades.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                    respuesta += `   ✅ Asistieron: ${unidad.asistio} estudiantes\n`;
                    respuesta += `   ❌ No asistieron: ${unidad.noAsistio} estudiantes\n`;
                    respuesta += `   📊 Porcentaje: ${unidad.asistencia}%\n`;
                });
            } else {
                respuesta += `📝 **SIN REGISTROS DE ASISTENCIA**\n\n`;
                respuesta += `No hay registros de asistencia por unidad para este curso.\n\n`;
                respuesta += `💡 **Para registrar asistencias:**\n`;
                respuesta += `1. Ve al módulo de "Asistencias por Unidad"\n`;
                respuesta += `2. Selecciona el curso y la unidad\n`;
                respuesta += `3. Marca la asistencia de cada estudiante\n`;
            }
            
            if (estudiantesConAsistencia.length > 0) {
                respuesta += `\n👥 **ESTUDIANTES CON BAJA ASISTENCIA:**\n`;
                
                estudiantesConAsistencia.slice(0, 5).forEach((est, i) => {
                    respuesta += `${i+1}. **${est.nombre}**\n`;
                    respuesta += `   📊 Asistencia: ${est.asistencia.asistenciaPorcentaje}%\n`;
                    respuesta += `   ✅ Asistió a: ${est.asistencia.asistio}/${est.asistencia.totalUnidades} unidades\n`;
                });
                
                if (estudiantesConAsistencia.length > 5) {
                    respuesta += `\n... y ${estudiantesConAsistencia.length - 5} estudiantes más\n`;
                }
            }
            
            return {
                text: respuesta,
                data: {
                    type: 'asistencias_curso',
                    curso: curso,
                    estadisticas: estadisticas,
                    estudiantesConAsistencia: estudiantesConAsistencia,
                    totalEstudiantes: estudiantesCurso.length
                }
            };
            
        } catch (error) {
            console.error('Error mostrando asistencias del curso:', error);
            return {
                text: `⚠️ **Error obteniendo asistencias del curso**\n\nNo pude obtener la información de asistencias.`,
                data: null
            };
        }
    }

    async handleCertificadosPorCurso(entities, rawMessage) {
        const lowerMessage = rawMessage.toLowerCase();
        
        let nombreCurso = entities.curso || null;
        if (!nombreCurso) {
            const cursoMatch = lowerMessage.match(/curso\s+([a-záéíóúñ0-9\s]+)(?:\s+usando|\s+con|$)/i);
            if (cursoMatch) {
                nombreCurso = cursoMatch[1].trim();
            }
        }
        
        let nombrePlantilla = entities.plantilla || null;
        if (!nombrePlantilla) {
            const plantillaMatch = lowerMessage.match(/usando\s+(?:la\s+)?plantilla\s+([a-záéíóúñ0-9\s]+)/i);
            if (plantillaMatch) {
                nombrePlantilla = plantillaMatch[1].trim();
            }
        }
        
        if (!nombreCurso) {
            return {
                text: `📚 **¿Para qué curso quieres generar certificados?**\n\nEspecifica el nombre del curso.\n\n💡 **Ejemplos:**\n• "hazme certificado del curso **Programación**"\n• "certificados para el curso **Matemáticas**"\n• "generar certificados por curso **Inglés**"`,
                data: null
            };
        }
        
        if (!nombrePlantilla) {
            const plantillas = this.getPlantillasDesdeStorage();
            if (plantillas.length === 0) {
                return {
                    text: `📄 **No hay plantillas disponibles**\n\nPrimero crea una plantilla en el editor de certificados.\n\nLuego usa: "hazme certificado del curso ${nombreCurso} usando la plantilla [nombre]"`,
                    data: null
                };
            }
            
            return {
                text: `📄 **Selecciona una plantilla para el curso ${nombreCurso}**\n\n**Plantillas disponibles:**\n${plantillas.slice(0, 5).map((p, i) => `${i+1}. **${p.nombre}**`).join('\n')}\n\n💡 **Usa:** "hazme certificado del curso ${nombreCurso} usando la plantilla **${plantillas[0].nombre}**"`,
                data: {
                    type: 'seleccionar_plantilla_curso',
                    curso: nombreCurso,
                    plantillas: plantillas
                }
            };
        }
        
        return await this.iniciarCertificadosPorCurso(nombreCurso, nombrePlantilla);
    }

    async iniciarCertificadosPorCurso(nombreCurso, nombrePlantilla) {
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(nombreCurso.toLowerCase()) ||
            nombreCurso.toLowerCase().includes(c.nombre.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(nombreCurso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${nombreCurso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                respuesta += `\n💡 **Prueba con:** "hazme certificado del curso ${cursosSimilares[0].nombre} usando la plantilla ${nombrePlantilla}"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${nombreCurso}".`,
                data: null
            };
        }
        
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );
        
        if (!plantilla) {
            const plantillasSimilares = plantillas.filter(p => 
                p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase().substring(0, 3))
            );
            
            if (plantillasSimilares.length > 0) {
                let respuesta = `❌ **No encontré la plantilla "${nombrePlantilla}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir una de estas?**\n\n`;
                
                plantillasSimilares.slice(0, 3).forEach((p, i) => {
                    respuesta += `${i+1}. **${p.nombre}**\n`;
                });
                
                respuesta += `\n💡 **Prueba con:** "hazme certificado del curso ${curso.nombre} usando la plantilla **${plantillasSimilares[0].nombre}**"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'plantillas_similares', 
                        plantillas: plantillasSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Plantilla no encontrada**\n\nNo encontré la plantilla "${nombrePlantilla}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo se pueden generar certificados sin estudiantes.`,
                data: null
            };
        }
        
        const camposPlantilla = plantilla.campos || [];
        const camposSolicitar = camposPlantilla.filter(campo => 
            campo.tipo.toLowerCase() !== 'nombre' && 
            !campo.valorPredeterminado
        );
        
        this.certificadosContexto = {
            tipo: 'por_curso',
            plantilla: plantilla,
            curso: curso,
            estudiantes: estudiantesCurso,
            certificados: [],
            pasoActual: 0,
            camposPorCertificado: {},
            camposSolicitar: camposSolicitar,
            camposCompletados: [],
            pasoCampoActual: 0
        };
        
        return this.solicitarDatosCertificadosCurso();
    }

    async solicitarDatosCertificadosCurso() {
        const { plantilla, curso, estudiantes, camposSolicitar, pasoCampoActual, camposCompletados } = this.certificadosContexto;
        
        if (pasoCampoActual >= camposSolicitar.length) {
            let respuesta = `🎉 **DATOS COMPLETADOS PARA EL CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
            respuesta += `**Plantilla:** ${plantilla.nombre}\n`;
            respuesta += `**Estudiantes:** ${estudiantes.length}\n`;
            respuesta += `**Curso:** ${curso.nombre}\n\n`;
            
            respuesta += `📋 **DATOS INGRESADOS:**\n`;
            camposCompletados.forEach((valor, index) => {
                const campo = camposSolicitar[index];
                respuesta += `• **${this.formatearNombreCampo(campo.tipo)}:** ${valor}\n`;
            });
            
            respuesta += `\n✅ **El campo "nombre" se rellenará automáticamente con el nombre de cada estudiante.**\n\n`;
            
            respuesta += `🔧 **¿Generar ${estudiantes.length} certificados ahora?** (sí/no)`;
            
            this.isEsperandoRespuestaCertificado = true;
            this.isEsperandoOpcionFinal = true;
            
            return {
                text: respuesta,
                data: {
                    type: 'confirmar_certificados_curso',
                    curso: curso,
                    plantilla: plantilla,
                    estudiantes: estudiantes,
                    camposCompletados: camposCompletados,
                    total: estudiantes.length
                }
            };
        }
        
        const campoActual = camposSolicitar[pasoCampoActual];
        
        let respuesta = `📄 **GENERAR CERTIFICADOS PARA CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `**Plantilla:** ${plantilla.nombre}\n`;
        respuesta += `**Estudiantes:** ${estudiantes.length}\n`;
        respuesta += `**Paso ${pasoCampoActual + 1} de ${camposSolicitar.length}**\n\n`;
        
        respuesta += `🔤 **INGRESA EL VALOR PARA EL SIGUIENTE CAMPO:**\n\n`;
        respuesta += `**Campo:** ${this.formatearNombreCampo(campoActual.tipo)}\n`;
        
        if (campoActual.tipo === 'curso') {
            respuesta += `💡 **Valor sugerido:** "${curso.nombre}"\n`;
        } else if (campoActual.tipo === 'fecha') {
            respuesta += `💡 **Valor sugerido:** "${new Date().toISOString().split('T')[0]}"\n`;
        } else if (campoActual.tipo === 'instructor') {
            const instructor = curso.instructorId ? 
                this.systemData.instructores.find(i => i.id === curso.instructorId) : null;
            if (instructor) {
                respuesta += `💡 **Valor sugerido:** "${instructor.nombre || 'Profesor'}"\n`;
            }
        }
        
        respuesta += `\n📝 **Este valor se aplicará a todos los ${estudiantes.length} certificados.**\n\n`;
        
        if (camposCompletados.length > 0) {
            respuesta += `📋 **Campos ya completados:**\n`;
            camposCompletados.forEach((valor, index) => {
                const campo = camposSolicitar[index];
                respuesta += `${index + 1}. **${this.formatearNombreCampo(campo.tipo)}:** ${valor}\n`;
            });
            respuesta += `\n`;
        }
        
        respuesta += `**Escribe el valor (o "cancelar" para detener):**`;
        
        this.isEsperandoRespuestaCertificado = true;
        this.isEsperandoOpcionFinal = false;
        
        return {
            text: respuesta,
            data: {
                type: 'solicitar_campo_certificados_curso',
                curso: curso,
                plantilla: plantilla,
                estudiantes: estudiantes,
                campoActual: campoActual,
                pasoActual: pasoCampoActual + 1,
                totalPasos: camposSolicitar.length,
                camposCompletados: camposCompletados
            }
        };
    }

    async procesarRespuestaCertificado(respuestaUsuario) {
        if (respuestaUsuario.toLowerCase().trim() === 'cancelar') {
            this.certificadosContexto = null;
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nSe ha cancelado la generación de certificados.`,
                data: null
            };
        }

        if (this.certificadosContexto && this.certificadosContexto.tipo === 'por_curso') {
            return await this.procesarRespuestaCertificadosCurso(respuestaUsuario);
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        const numeroCertificado = this.certificadosContexto.pasoActual;
        
        const lineas = respuestaUsuario.split('\n')
            .map(l => l.trim())
            .filter(l => l.length > 0);
        
        if (lineas.length < campos.length) {
            const faltan = campos.length - lineas.length;
            return {
                text: `⚠️ **FALTAN VALORES**\n\nRecibí ${lineas.length} valores, pero necesito ${campos.length}.\n\n❌ **Faltan ${faltan} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas.**`,
                data: null
            };
        }
        
        if (lineas.length > campos.length) {
            const sobran = lineas.length - campos.length;
            return {
                text: `⚠️ **VALORES DE MÁS**\n\nRecibí ${lineas.length} valores, pero solo necesito ${campos.length}.\n\n❌ **Sobran ${sobran} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas.**`,
                data: null
            };
        }

        const errores = [];
        const datosCertificado = {};
        
        campos.forEach((campo, i) => {
            const valor = lineas[i];
            datosCertificado[campo.tipo] = valor;
            
            if (!valor || valor.trim() === '') {
                errores.push(`• El campo "${this.formatearNombreCampo(campo.tipo)}" está vacío`);
            }
        });

        if (errores.length > 0) {
            return {
                text: `❌ **ERRORES DE VALIDACIÓN**\n\n${errores.join('\n')}\n\n💡 **Por favor, corrige los errores.**`,
                data: null
            };
        }

        this.certificadosContexto.certificados.push({
            numero: numeroCertificado,
            datos: datosCertificado,
            estudiante: datosCertificado.nombre || `Certificado ${numeroCertificado}`,
            plantillaId: plantilla.id || plantilla.nombre,
            plantillaNombre: plantilla.nombre
        });

        this.certificadosContexto.camposPorCertificado[numeroCertificado] = datosCertificado;

        let respuesta = `✅ **CERTIFICADO ${numeroCertificado} GUARDADO**\n\n`;
        respuesta += `Se han guardado los datos para:\n`;
        respuesta += `**Estudiante:** ${datosCertificado.nombre || 'No especificado'}\n`;
        if (datosCertificado.curso) respuesta += `**Curso:** ${datosCertificado.curso}\n\n`;

        if (numeroCertificado < this.certificadosContexto.cantidad) {
            respuesta += `⏭️ **CONTINUANDO CON EL SIGUIENTE CERTIFICADO**\n\n`;
            const siguienteRespuesta = await this.solicitarDatosCertificado(numeroCertificado + 1);
            return siguienteRespuesta;
        } else {
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = true;
            return await this.finalizarRellenadoMasivo();
        }
    }

    async procesarRespuestaCertificadosCurso(respuestaUsuario) {
        const { plantilla, curso, estudiantes, camposSolicitar, pasoCampoActual, camposCompletados } = this.certificadosContexto;
        
        if (respuestaUsuario.toLowerCase().trim() === 'cancelar') {
            this.certificadosContexto = null;
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nSe ha cancelado la generación de certificados para el curso ${curso.nombre}.`,
                data: null
            };
        }
        
        if (this.isEsperandoOpcionFinal) {
            if (respuestaUsuario.toLowerCase().trim() === 'sí' || respuestaUsuario.toLowerCase().trim() === 'si') {
                return await this.generarCertificadosAutomaticosCurso();
            } else {
                this.certificadosContexto = null;
                this.isEsperandoRespuestaCertificado = false;
                this.isEsperandoOpcionFinal = false;
                return {
                    text: `❌ **PROCESO CANCELADO**\n\nNo se generaron certificados para el curso ${curso.nombre}.`,
                    data: null
                };
            }
        }
        
        const valor = respuestaUsuario.trim();
        
        if (!valor) {
            return {
                text: `⚠️ **VALOR REQUERIDO**\n\nPor favor, ingresa un valor para el campo.`,
                data: null
            };
        }
        
        const campoActual = camposSolicitar[pasoCampoActual];
        
        this.certificadosContexto.camposCompletados.push(valor);
        this.certificadosContexto.pasoCampoActual++;
        
        return this.solicitarDatosCertificadosCurso();
    }

    async generarCertificadosAutomaticosCurso() {
        const { plantilla, curso, estudiantes, camposSolicitar, camposCompletados } = this.certificadosContexto;
        
        const certificadosGenerados = [];
        
        estudiantes.forEach((estudiante, index) => {
            const datosCertificado = {
                nombre: this.formatearNombreCompleto(estudiante)
            };
            
            camposSolicitar.forEach((campo, i) => {
                datosCertificado[campo.tipo] = camposCompletados[i];
            });
            
            const camposPlantilla = plantilla.campos || [];
            camposPlantilla.forEach(campo => {
                if (campo.valorPredeterminado && !datosCertificado[campo.tipo]) {
                    datosCertificado[campo.tipo] = campo.valorPredeterminado;
                }
            });
            
            if (!datosCertificado.curso) {
                datosCertificado.curso = curso.nombre;
            }
            
            if (!datosCertificado.fecha) {
                datosCertificado.fecha = new Date().toISOString().split('T')[0];
            }
            
            const nuevoCertificado = {
                id: Date.now() + index + Math.floor(Math.random() * 1000),
                plantillaId: plantilla.id || plantilla.nombre,
                plantillaNombre: plantilla.nombre,
                datos: datosCertificado,
                fechaCreacion: new Date().toISOString(),
                estudiante: this.formatearNombreCompleto(estudiante),
                estudianteId: estudiante.id,
                cursoId: curso.id,
                cursoNombre: curso.nombre,
                numero: index + 1,
                estado: 'generado',
                fechaGeneracion: new Date().toISOString(),
                tipo: 'generado_por_curso'
            };
            
            certificadosGenerados.push(nuevoCertificado);
        });
        
        const certificadosExistentes = this.getCertificadosDesdeStorage();
        certificadosExistentes.push(...certificadosGenerados);
        this.saveCertificadosToStorage(certificadosExistentes);
        
        await this.loadAllSystemData();
        
        this.certificadosContexto = null;
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        let respuesta = `🎉 **CERTIFICADOS GENERADOS EXITOSAMENTE**\n\n`;
        respuesta += `✅ **Se han generado ${certificadosGenerados.length} certificados para el curso ${curso.nombre}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Curso:** ${curso.nombre}\n`;
        respuesta += `• **Plantilla:** ${plantilla.nombre}\n`;
        respuesta += `• **Total estudiantes:** ${estudiantes.length}\n`;
        respuesta += `• **Certificados generados:** ${certificadosGenerados.length}\n\n`;
        
        respuesta += `📋 **DATOS UTILIZADOS:**\n`;
        camposSolicitar.forEach((campo, i) => {
            respuesta += `• **${this.formatearNombreCampo(campo.tipo)}:** ${camposCompletados[i]}\n`;
        });
        respuesta += `• **Nombre:** (se rellenó automáticamente)\n\n`;
        
        respuesta += `👥 **ESTUDIANTES PROCESADOS:**\n`;
        
        estudiantes.slice(0, 5).forEach((est, i) => {
            respuesta += `${i+1}. **${this.formatearNombreCompleto(est)}** - ✅\n`;
        });
        
        if (estudiantes.length > 5) {
            respuesta += `... y ${estudiantes.length - 5} estudiantes más\n`;
        }
        
        respuesta += `\n📁 **LOS CERTIFICADOS ESTÁN DISPONIBLES EN:**\n`;
        respuesta += `• Gestión de Certificados → Ver Certificados\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'certificados_curso_generados',
                curso: curso,
                plantilla: plantilla,
                certificados: certificadosGenerados,
                total: certificadosGenerados.length
            }
        };
    }

    formatearNombreCampo(tipo) {
        const nombres = {
            'nombre': 'Nombre del Estudiante',
            'curso': 'Nombre del Curso',
            'fecha': 'Fecha',
            'instructor': 'Instructor',
            'horas': 'Horas del Curso',
            'duracion': 'Duración',
            'modalidad': 'Modalidad',
            'nota': 'Nota Final',
            'calificacion': 'Calificación',
            'codigo': 'Código',
            'referencia': 'Referencia',
            'lugar': 'Lugar',
            'horario': 'Horario',
            'descripcion': 'Descripción',
            'objetivo': 'Objetivo',
            'contenido': 'Contenido',
            'evaluacion': 'Evaluación',
            'certificado': 'Número de Certificado',
            'fecha_inicio': 'Fecha de Inicio',
            'fecha_fin': 'Fecha de Fin'
        };
        return nombres[tipo] || tipo.charAt(0).toUpperCase() + tipo.slice(1);
    }

    async handleCertificadosAutomaticos(entities, rawMessage) {
        const lowerMessage = rawMessage.toLowerCase();
        
        if (lowerMessage.includes('certificado del curso') || lowerMessage.includes('certificados por curso')) {
            return await this.handleCertificadosPorCurso(entities, rawMessage);
        }
        
        const cantidadMatch = lowerMessage.match(/(\d+)\s*certificados?/i);
        const cantidad = cantidadMatch ? parseInt(cantidadMatch[1]) : entities.cantidad || null;
        
        let nombrePlantilla = entities.plantilla || null;
        if (!nombrePlantilla) {
            nombrePlantilla = this.detectarNombrePlantilla(rawMessage);
        }
        
        if (nombrePlantilla && cantidad) {
            return await this.iniciarRellenadoMasivo(nombrePlantilla, cantidad);
        } else if (nombrePlantilla) {
            return await this.mostrarInfoPlantilla(nombrePlantilla);
        } else {
            return await this.mostrarMenuCertificados();
        }
    }

    detectarNombrePlantilla(mensaje) {
        const plantillas = this.getPlantillasDesdeStorage();
        for (const plantilla of plantillas) {
            if (mensaje.toLowerCase().includes(plantilla.nombre.toLowerCase())) {
                return plantilla.nombre;
            }
        }
        return null;
    }

    getPlantillasDesdeStorage() {
        try {
            let encrypted = localStorage.getItem('inventory_plantillas_certificados');
            if (!encrypted) {
                encrypted = localStorage.getItem('inventory_plantillas');
            }
            
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo plantillas:', error);
        }
        return [];
    }

    async mostrarMenuCertificados() {
        const plantillas = this.getPlantillasDesdeStorage();
        
        if (plantillas.length === 0) {
            return {
                text: `📄 **GESTIÓN DE CERTIFICADOS**\n\nNo hay plantillas disponibles.\n\n💡 **Primero necesitas:**\n1. Crear una plantilla en el editor\n2. Definir los campos\n3. Guardarla con un nombre\n\nLuego podrás decirme: "generar 3 certificados con la plantilla [nombre]"`,
                data: null
            };
        }

        let respuesta = `📄 **GESTIÓN DE CERTIFICADOS - PLANTILLAS DISPONIBLES**\n\n`;
        
        plantillas.slice(0, 5).forEach((plantilla, i) => {
            respuesta += `**${i+1}. ${plantilla.nombre}**\n`;
            respuesta += `   📝 **Campos:** ${plantilla.campos ? plantilla.campos.map(c => c.tipo).join(', ') : 'Sin campos'}\n\n`;
        });

        if (plantillas.length > 5) {
            respuesta += `... y ${plantillas.length - 5} plantillas más\n\n`;
        }

        respuesta += `🔧 **COMANDOS DISPONIBLES:**\n`;
        respuesta += `• "generar 3 certificados con la plantilla [nombre]"\n`;
        respuesta += `• "hazme certificado del curso [nombre] usando la plantilla [nombre]"\n`;
        respuesta += `• "mostrar campos de [plantilla]"\n\n`;

        respuesta += `💡 **EJEMPLOS:**\n`;
        respuesta += `• "hazme 5 certificados con la plantilla ${plantillas[0]?.nombre || 'Certificado'}"\n`;
        respuesta += `• "hazme certificado del curso Programación usando la plantilla ${plantillas[0]?.nombre || 'Certificado'}"\n`;

        return {
            text: respuesta,
            data: {
                type: 'menu_certificados',
                plantillas: plantillas
            }
        };
    }

    async mostrarInfoPlantilla(nombrePlantilla) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            const sugerencias = plantillas.filter(p => 
                p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase().substring(0, 3))
            );
            
            let respuesta = `❌ **Plantilla no encontrada**\n\nNo encontré la plantilla "${nombrePlantilla}".\n\n`;
            
            if (sugerencias.length > 0) {
                respuesta += `**¿Quizás quisiste decir?**\n`;
                sugerencias.slice(0, 3).forEach(p => {
                    respuesta += `• **${p.nombre}**\n`;
                });
            }
            
            return {
                text: respuesta,
                data: null
            };
        }

        let respuesta = `📄 **INFORMACIÓN DE PLANTILLA**\n\n`;
        respuesta += `**${plantilla.nombre.toUpperCase()}**\n\n`;
        
        if (plantilla.campos && plantilla.campos.length > 0) {
            respuesta += `🔤 **CAMPOS DISPONIBLES:**\n`;
            plantilla.campos.forEach((campo, i) => {
                const nombreCampo = this.formatearNombreCampo(campo.tipo);
                respuesta += `**${i+1}. ${nombreCampo}**`;
                if (campo.valorPredeterminado) {
                    respuesta += ` (Valor predeterminado: "${campo.valorPredeterminado}")`;
                }
                respuesta += `\n`;
            });
        }

        respuesta += `\n🔧 **PARA USAR ESTA PLANTILLA:**\n`;
        respuesta += `• "generar 5 certificados con ${plantilla.nombre}"\n`;
        respuesta += `• "hazme certificado del curso [curso] usando ${plantilla.nombre}"\n`;

        return {
            text: respuesta,
            data: {
                type: 'info_plantilla',
                plantilla: plantilla,
                campos: plantilla.campos ? plantilla.campos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo),
                    valorPredeterminado: c.valorPredeterminado
                })) : []
            }
        };
    }

    async iniciarRellenadoMasivo(nombrePlantilla, cantidad) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            return {
                text: `❌ **Plantilla no encontrada**\n\nNo puedo encontrar la plantilla "${nombrePlantilla}".`,
                data: null
            };
        }

        if (cantidad > 20) {
            return {
                text: `⚠️ **Límite excedido**\n\nSolo puedo generar hasta 20 certificados a la vez.\n\n💡 **Sugerencias:**\n• Genera lotes más pequeños\n• Divide en grupos de 10 certificados`,
                data: null
            };
        }

        this.certificadosContexto = {
            tipo: 'individual',
            plantilla: plantilla,
            cantidad: cantidad,
            certificados: [],
            pasoActual: 0,
            camposPorCertificado: {}
        };

        return this.solicitarDatosCertificado(1);
    }

    async solicitarDatosCertificado(numeroCertificado) {
        if (numeroCertificado > this.certificadosContexto.cantidad) {
            return this.finalizarRellenadoMasivo();
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        const camposRequeridos = campos.filter(campo => !campo.valorPredeterminado);
        
        let respuesta = `📄 **CERTIFICADO ${numeroCertificado} DE ${this.certificadosContexto.cantidad}**\n\n`;
        respuesta += `**Plantilla:** ${plantilla.nombre}\n\n`;
        
        if (campos.length === 0) {
            respuesta += `⚠️ **Esta plantilla no tiene campos definidos.**\n\n`;
            respuesta += `Necesito que la plantilla tenga campos definidos.\n\n`;
            respuesta += `💡 **Acciones:**\n`;
            respuesta += `• Edita la plantilla para agregar campos\n`;
            respuesta += `• Usa otra plantilla\n`;
            respuesta += `• Cancela este proceso escribiendo "cancelar"`;
            
            return {
                text: respuesta,
                data: null
            };
        }
        
        respuesta += `🔤 **POR FAVOR, COMPLETA LOS CAMPOS:**\n\n`;

        camposRequeridos.forEach((campo, i) => {
            respuesta += `${i+1}. **${this.formatearNombreCampo(campo.tipo)}:**\n`;
        });

        if (campos.length > camposRequeridos.length) {
            respuesta += `\n💡 **Nota:** Algunos campos tienen valores predeterminados y no necesitan completarse.\n`;
        }

        respuesta += `\n📋 **INSTRUCCIONES:**\n`;
        respuesta += `• Escribe los valores **en el mismo orden**\n`;
        respuesta += `• **Un valor por línea**\n`;
        respuesta += `• Ejemplo para ${camposRequeridos.length} campos:\n`;
        respuesta += `  \`\`\`\n`;
        
        camposRequeridos.forEach((campo, i) => {
            if (campo.tipo === 'nombre') {
                respuesta += `  Juan Pérez\n`;
            } else if (campo.tipo === 'curso') {
                respuesta += `  Programación Avanzada\n`;
            } else if (campo.tipo === 'fecha') {
                respuesta += `  2024-01-15\n`;
            } else {
                respuesta += `  Valor del campo\n`;
            }
        });
        
        respuesta += `  \`\`\`\n\n`;
        respuesta += `**Escribe los ${camposRequeridos.length} valores ahora (o "cancelar" para detener):**`;

        this.certificadosContexto.pasoActual = numeroCertificado;
        this.isEsperandoRespuestaCertificado = true;
        this.isEsperandoOpcionFinal = false;

        return {
            text: respuesta,
            data: {
                type: 'solicitar_datos_certificado',
                numero: numeroCertificado,
                total: this.certificadosContexto.cantidad,
                campos: camposRequeridos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo)
                }))
            }
        };
    }

    async finalizarRellenadoMasivo() {
        const { plantilla, cantidad, certificados } = this.certificadosContexto;
        
        let respuesta = `🎉 **GENERACIÓN MASIVA COMPLETADA**\n\n`;
        respuesta += `✅ **Se han procesado ${certificados.length} certificados**\n\n`;
        
        respuesta += `🔧 **OPCIONES DISPONIBLES:**\n`;
        respuesta += `1. **Guardar todos los certificados**\n`;
        respuesta += `2. **Cancelar y descartar**\n\n`;
        
        respuesta += `**Escribe 1 o 2:**`;

        return {
            text: respuesta,
            data: {
                type: 'finalizar_certificados',
                total: certificados.length,
                certificados: certificados,
                plantilla: plantilla
            }
        };
    }

    async procesarOpcionFinal(opcion) {
        if (!this.certificadosContexto) {
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `⚠️ **No hay proceso de certificados activo**`,
                data: null
            };
        }
        
        if (this.certificadosContexto.tipo === 'por_curso') {
            return await this.procesarOpcionFinalCertificadosCurso(opcion);
        }
        
        const { plantilla, certificados } = this.certificadosContexto;
        const opcionLimpia = opcion.trim().toLowerCase();
        
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        switch(opcionLimpia) {
            case '1':
            case 'guardar':
                return await this.guardarCertificadosMasivos();
            case '2':
            case 'cancelar':
                this.certificadosContexto = null;
                return {
                    text: `❌ **OPERACIÓN CANCELADA**\n\nSe han descartados los certificados.`,
                    data: null
                };
            default:
                this.isEsperandoOpcionFinal = true;
                return {
                    text: `⚠️ **OPCIÓN NO VÁLIDA**\n\nPor favor, selecciona:\n\n1. **Guardar todos los certificados**\n2. **Cancelar**\n\n**Escribe 1 o 2:**`,
                    data: null
                };
        }
    }

    async procesarOpcionFinalCertificadosCurso(opcion) {
        const { curso } = this.certificadosContexto;
        const opcionLimpia = opcion.trim().toLowerCase();
        
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        if (opcionLimpia === 'sí' || opcionLimpia === 'si') {
            return await this.generarCertificadosAutomaticosCurso();
        } else {
            this.certificadosContexto = null;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nNo se generaron certificados para el curso ${curso.nombre}.`,
                data: null
            };
        }
    }

    async guardarCertificadosMasivos() {
        const { plantilla, certificados } = this.certificadosContexto;
        const certificadosExistentes = this.getCertificadosDesdeStorage();
        
        let guardados = 0;
        const nuevosCertificados = [];
        
        certificados.forEach(cert => {
            const nuevoCertificado = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                plantillaId: plantilla.id || plantilla.nombre,
                plantillaNombre: plantilla.nombre,
                datos: cert.datos,
                fechaCreacion: new Date().toISOString(),
                estudiante: cert.datos.nombre || `Certificado ${cert.numero}`,
                numero: cert.numero,
                estado: 'generado',
                fechaGeneracion: new Date().toISOString()
            };
            
            certificadosExistentes.push(nuevoCertificado);
            nuevosCertificados.push(nuevoCertificado);
            guardados++;
        });
        
        this.saveCertificadosToStorage(certificadosExistentes);
        this.certificadosContexto = null;
        await this.loadAllSystemData();
        
        return {
            text: `✅ **${guardados} CERTIFICADOS GUARDADOS**\n\nLos certificados han sido guardados exitosamente.\n\n📁 **Puedes encontrarlos en:**\n• Gestión de Certificados → Ver Certificados`,
            data: {
                type: 'certificados_guardados',
                total: guardados,
                certificados: nuevosCertificados
            }
        };
    }

    async handleAsistenciasEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "📅 **¿De qué estudiante quieres ver las asistencias por unidad?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"asistencias de **Ana López**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (!curso) {
            return {
                text: `📅 **ASISTENCIAS DE ${nombreCompleto.toUpperCase()}**\n\n❌ **El estudiante no está inscrito en ningún curso.**`,
                data: {
                    type: 'asistencias_estudiante',
                    estudiante: estudiante,
                    error: 'No inscrito en curso'
                }
            };
        }
        
        const asistencias = await this.obtenerAsistenciasEstudiantePorUnidad(estudiante.id, curso.id);
        
        let respuesta = `📅 **ASISTENCIAS POR UNIDAD - ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📚 **Curso:** ${curso.nombre}\n\n`;
        
        if (asistencias.unidades.length === 0) {
            respuesta += `📝 **No hay registros de asistencia por unidad**\n\n`;
            respuesta += `El estudiante no tiene registros de asistencia en las unidades del curso.\n\n`;
            
            if (curso.unidades && curso.unidades.length > 0) {
                respuesta += `📖 **Unidades del curso:**\n`;
                curso.unidades.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                });
                respuesta += `\n💡 **Para registrar asistencias:**\n`;
                respuesta += `• Ve al módulo de "Asistencias por Unidad"\n`;
                respuesta += `• Selecciona el curso y la unidad\n`;
                respuesta += `• Marca la asistencia del estudiante\n`;
            }
        } else {
            respuesta += `📊 **RESUMEN DE ASISTENCIA:**\n`;
            respuesta += `• **Total unidades:** ${asistencias.totalUnidades}\n`;
            respuesta += `• **Unidades asistidas:** ${asistencias.asistio}\n`;
            respuesta += `• **Unidades no asistidas:** ${asistencias.noAsistio}\n`;
            respuesta += `• **Porcentaje de asistencia:** ${asistencias.porcentajeAsistencia}%\n\n`;
            
            respuesta += `📖 **DETALLE POR UNIDAD:**\n`;
            
            asistencias.unidades.forEach((unidad, i) => {
                const estado = unidad.asistio ? '✅ Asistió' : '❌ No asistió';
                respuesta += `${i+1}. **${unidad.nombreUnidad}** - ${estado}\n`;
                if (unidad.fecha) {
                    respuesta += `   📅 Fecha: ${unidad.fecha}\n`;
                }
                if (unidad.justificacion && !unidad.asistio) {
                    respuesta += `   📝 Justificación: ${unidad.justificacion}\n`;
                }
            });
            
            respuesta += `\n📈 **ANÁLISIS:**\n`;
            if (parseFloat(asistencias.porcentajeAsistencia) >= 80) {
                respuesta += `✅ **Excelente asistencia** - El estudiante asiste regularmente a las unidades.\n`;
            } else if (parseFloat(asistencias.porcentajeAsistencia) >= 60) {
                respuesta += `⚠️ **Asistencia regular** - Se recomienda monitorear la asistencia.\n`;
            } else {
                respuesta += `❌ **Baja asistencia** - Necesita atención inmediata.\n`;
                respuesta += `💡 **Recomendaciones:**\n`;
                respuesta += `• Contactar al estudiante\n`;
                respuesta += `• Revisar justificaciones\n`;
                respuesta += `• Implementar seguimiento personalizado\n`;
            }
        }
        
        return {
            text: respuesta,
            data: {
                type: 'asistencias_estudiante_unidades',
                estudiante: estudiante,
                curso: curso,
                asistencias: asistencias,
                resumen: {
                    porcentajeAsistencia: asistencias.porcentajeAsistencia,
                    asistio: asistencias.asistio,
                    noAsistio: asistencias.noAsistio,
                    totalUnidades: asistencias.totalUnidades
                }
            }
        };
    }

    async obtenerAsistenciasEstudiantePorUnidad(estudianteId, cursoId) {
        const curso = this.systemData.cursos.find(c => c.id === cursoId);
        if (!curso) {
            return { unidades: [], totalUnidades: 0, asistio: 0, noAsistio: 0, porcentajeAsistencia: '0' };
        }
        
        const unidades = curso.unidades || [];
        const asistencias = this.systemData.asistenciasUnidades || [];
        
        const resultado = {
            unidades: [],
            totalUnidades: unidades.length,
            asistio: 0,
            noAsistio: 0,
            porcentajeAsistencia: '0'
        };
        
        if (unidades.length === 0) {
            return resultado;
        }
        
        unidades.forEach(unidad => {
            const asistencia = asistencias.find(a => 
                a.estudianteId === estudianteId && 
                a.cursoId === cursoId && 
                a.unidadId === unidad.id
            );
            
            if (asistencia) {
                resultado.unidades.push({
                    id: unidad.id,
                    nombreUnidad: unidad.nombre,
                    asistio: asistencia.asistio !== undefined ? asistencia.asistio : true,
                    fecha: asistencia.fecha || null,
                    justificacion: asistencia.justificacion || null
                });
                
                if (asistencia.asistio) {
                    resultado.asistio++;
                } else {
                    resultado.noAsistio++;
                }
            } else {
                resultado.unidades.push({
                    id: unidad.id,
                    nombreUnidad: unidad.nombre,
                    asistio: false,
                    fecha: null,
                    justificacion: null
                });
                resultado.noAsistio++;
            }
        });
        
        if (resultado.totalUnidades > 0) {
            resultado.porcentajeAsistencia = ((resultado.asistio / resultado.totalUnidades) * 100).toFixed(1);
        }
        
        return resultado;
    }

    async handleDeudasPorCurso(nombreCurso) {
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(nombreCurso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(nombreCurso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${nombreCurso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${nombreCurso}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo hay deudas para mostrar.`,
                data: null
            };
        }
        
        const pagosPendientes = this.systemData.pagos.filter(p => p.estado !== 'pagado');
        const estudiantesConDeuda = [];
        let deudaTotal = 0;
        
        estudiantesCurso.forEach(estudiante => {
            const pagosEstudiante = pagosPendientes.filter(p => p.estudianteId === estudiante.id);
            if (pagosEstudiante.length > 0) {
                const totalDeuda = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
                estudiantesConDeuda.push({
                    estudiante: estudiante,
                    totalDeuda: totalDeuda,
                    pagos: pagosEstudiante.length
                });
                deudaTotal += totalDeuda;
            }
        });
        
        if (estudiantesConDeuda.length === 0) {
            return {
                text: `💰 **DEUDAS DEL CURSO: ${curso.nombre.toUpperCase()}**\n\n✅ **No hay deudas pendientes**\n\nTodos los estudiantes de este curso están al día en sus pagos.`,
                data: null
            };
        }
        
        let respuesta = `💰 **DEUDAS DEL CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesConDeuda.length}/${estudiantesCurso.length}\n`;
        respuesta += `• **Deuda total:** $${deudaTotal.toFixed(2)}\n`;
        respuesta += `• **Deuda promedio:** $${(deudaTotal / estudiantesConDeuda.length).toFixed(2)}\n\n`;
        
        respuesta += `👥 **ESTUDIANTES CON DEUDA:**\n`;
        
        estudiantesConDeuda.forEach((e, i) => {
            const nombreCompleto = this.formatearNombreCompleto(e.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 Deuda: $${e.totalDeuda.toFixed(2)}\n`;
            respuesta += `   📝 Pagos pendientes: ${e.pagos}\n`;
        });
        
        return {
            text: respuesta,
            data: {
                type: 'deudas_curso',
                curso: curso,
                estudiantesConDeuda: estudiantesConDeuda,
                deudaTotal: deudaTotal,
                totalEstudiantes: estudiantesCurso.length
            }
        };
    }

    async handlePagosPendientes() {
        const pagosPendientes = this.systemData.pagos.filter(p => p.estado !== 'pagado');
        
        if (pagosPendientes.length === 0) {
            return {
                text: "✅ **NO HAY PAGOS PENDIENTES**\n\n¡Todos los pagos están al día!",
                data: null
            };
        }
        
        const estudiantesConDeuda = {};
        let deudaTotal = 0;
        let totalPagosPendientes = 0;
        
        pagosPendientes.forEach(pago => {
            const estudiante = this.systemData.estudiantes.find(e => e.id === pago.estudianteId);
            if (estudiante) {
                if (!estudiantesConDeuda[estudiante.id]) {
                    estudiantesConDeuda[estudiante.id] = {
                        estudiante: estudiante,
                        totalDeuda: 0,
                        pagos: [],
                        curso: null
                    };
                    
                    const cursoEstudiante = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                    if (cursoEstudiante) {
                        estudiantesConDeuda[estudiante.id].curso = cursoEstudiante.nombre;
                    }
                }
                const monto = parseFloat(pago.monto) || 0;
                estudiantesConDeuda[estudiante.id].totalDeuda += monto;
                estudiantesConDeuda[estudiante.id].pagos.push(pago);
                deudaTotal += monto;
                totalPagosPendientes++;
            }
        });
        
        const estudiantesLista = Object.values(estudiantesConDeuda);
        estudiantesLista.sort((a, b) => b.totalDeuda - a.totalDeuda);
        
        const deudaPorCurso = {};
        estudiantesLista.forEach(e => {
            const cursoNombre = e.curso || 'Sin curso';
            if (!deudaPorCurso[cursoNombre]) {
                deudaPorCurso[cursoNombre] = {
                    totalDeuda: 0,
                    estudiantes: 0
                };
            }
            deudaPorCurso[cursoNombre].totalDeuda += e.totalDeuda;
            deudaPorCurso[cursoNombre].estudiantes++;
        });
        
        let respuesta = `⚠️ **PAGOS PENDIENTES**\n\n`;
        respuesta += `📊 **RESUMEN**\n`;
        respuesta += `• **Pagos pendientes:** ${totalPagosPendientes}\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesLista.length}\n`;
        respuesta += `• **Deuda total:** $${deudaTotal.toFixed(2)}\n\n`;
        
        respuesta += `👥 **TOP 5 ESTUDIANTES CON MAYOR DEUDA**\n`;
        
        estudiantesLista.slice(0, 5).forEach((e, i) => {
            const nombreCompleto = this.formatearNombreCompleto(e.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 $${e.totalDeuda.toFixed(2)}\n`;
            if (e.curso) {
                respuesta += `   📚 ${e.curso}\n`;
            }
        });
        
        if (estudiantesLista.length > 5) {
            respuesta += `\n... y ${estudiantesLista.length - 5} estudiantes más\n`;
        }
        
        respuesta += `\n💡 **PARA DEUDAS POR CURSO ESPECÍFICO:**\n`;
        respuesta += `• "deudas del curso [nombre del curso]"`;
        
        return {
            text: respuesta,
            data: {
                type: 'pagos_pendientes',
                totalPendientes: totalPagosPendientes,
                estudiantesConDeuda: estudiantesLista,
                deudaTotal: deudaTotal,
                deudaPorCurso: deudaPorCurso
            }
        };
    }

    async handlePerfilCompleto(entities, rawMessage) {
        if (!entities.nombre) {
            return {
                text: "👤 **¿De qué estudiante quieres ver el perfil completo?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"perfil completo de **María González**\"",
                data: null
            };
        }
        
        const perfil = await this.getPerfilCompletoEstudiante(entities.nombre);
        
        if (!perfil) {
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    respuesta += `${i+1}. **${nombreCompleto}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré "${entities.nombre}".`,
                data: null
            };
        }
        
        return {
            text: this.formatearPerfilCompleto(perfil),
            data: {
                type: 'perfil_completo',
                perfil: perfil
            }
        };
    }

    async getPerfilCompletoEstudiante(nombreEstudiante) {
        const { estudiantes, cursos, pagos, calificaciones } = this.systemData;
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(nombreEstudiante, estudiantes);
        
        if (estudiantesEncontrados.length === 0) {
            return null;
        }
        
        let estudiante;
        if (estudiantesEncontrados.length > 1) {
            estudiantesEncontrados.sort((a, b) => b.score - a.score);
            estudiante = estudiantesEncontrados[0].estudiante;
        } else {
            estudiante = estudiantesEncontrados[0].estudiante;
        }
        
        const curso = cursos.find(c => c.id === estudiante.cursoId);
        const pagosEstudiante = pagos.filter(p => p.estudianteId === estudiante.id);
        const notas = calificaciones.filter(c => c.estudianteId === estudiante.id);
        
        let asistenciasUnidades = { unidades: [], porcentajeAsistencia: '0' };
        if (curso) {
            asistenciasUnidades = await this.obtenerAsistenciasEstudiantePorUnidad(estudiante.id, curso.id);
        }
        
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioNotas = notas.length > 0 ? 
            (notas.reduce((sum, n) => sum + parseFloat(n.nota || 0), 0) / notas.length).toFixed(2) : '0.00';
        
        return {
            infoBasica: estudiante,
            curso: curso,
            pagos: pagosEstudiante,
            asistenciasUnidades: asistenciasUnidades,
            calificaciones: notas,
            resumen: {
                totalPagos: pagosEstudiante.length,
                pagosCompletados: pagosCompletados.length,
                pagosPendientes: pagosPendientes.length,
                montoPagado: montoPagado,
                montoPendiente: montoPendiente,
                promedioNotas: promedioNotas,
                totalCalificaciones: notas.length,
                porcentajeAsistencia: asistenciasUnidades.porcentajeAsistencia,
                unidadesAsistidas: asistenciasUnidades.asistio,
                totalUnidades: asistenciasUnidades.totalUnidades
            }
        };
    }

    buscarEstudiantesPorNombreYApellido(nombreCompleto, listaEstudiantes) {
        const busqueda = nombreCompleto.toLowerCase().trim();
        const palabrasBuscadas = busqueda.split(' ').filter(p => p.length > 2);
        
        if (palabrasBuscadas.length === 0) {
            return [];
        }
        
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            let score = 0;
            
            const nombre = (estudiante.nombre || '').toLowerCase();
            const apellido = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombre} ${apellido}`.trim();
            const cedula = (estudiante.cedula || '').toLowerCase();
            
            if (nombreCompletoEst === busqueda) {
                score = 100;
            }
            else if (nombreCompletoEst.includes(busqueda) || busqueda.includes(nombreCompletoEst)) {
                score = 80;
            }
            else if (nombre.includes(busqueda) || apellido.includes(busqueda)) {
                score = 70;
            }
            else if (cedula && cedula.includes(busqueda)) {
                score = 90;
            }
            else if (palabrasBuscadas.length > 0) {
                let coincidencias = 0;
                
                palabrasBuscadas.forEach(palabra => {
                    if (nombreCompletoEst.includes(palabra)) {
                        coincidencias++;
                        score += 20;
                    } else if (nombre.includes(palabra) || apellido.includes(palabra)) {
                        coincidencias++;
                        score += 15;
                    }
                });
                
                if (coincidencias === palabrasBuscadas.length) {
                    score += 30;
                }
            }
            
            if (score > 30) {
                resultados.push({
                    estudiante: estudiante,
                    score: score,
                    nombreCompleto: this.formatearNombreCompleto(estudiante)
                });
            }
        });
        
        return resultados.sort((a, b) => b.score - a.score);
    }

    buscarEstudiantesSimilaridad(nombre, listaEstudiantes) {
        const busqueda = nombre.toLowerCase();
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            const nombreEst = (estudiante.nombre || '').toLowerCase();
            const apellidoEst = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombreEst} ${apellidoEst}`.trim();
            
            let similitud = 0;
            
            const palabrasBuscadas = busqueda.split(' ');
            const palabrasEstudiante = nombreCompletoEst.split(' ');
            
            palabrasBuscadas.forEach(palabraBus => {
                if (palabraBus.length < 3) return;
                
                palabrasEstudiante.forEach(palabraEst => {
                    if (palabraEst.includes(palabraBus) || palabraBus.includes(palabraEst)) {
                        similitud += 20;
                    }
                });
            });
            
            if (similitud > 10) {
                resultados.push(estudiante);
            }
        });
        
        return resultados.slice(0, 5);
    }

    formatearNombreCompleto(estudiante) {
        const nombre = estudiante.nombre || '';
        const apellido = estudiante.apellido || '';
        return `${nombre} ${apellido}`.trim();
    }

    formatearPerfilCompleto(perfil) {
        const estudiante = perfil.infoBasica;
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        let respuesta = `📋 **PERFIL COMPLETO - ${nombreCompleto.toUpperCase()}**\n\n`;
        
        respuesta += `👤 **INFORMACIÓN PERSONAL**\n`;
        respuesta += `• **Nombre:** ${nombreCompleto}\n`;
        if (estudiante.cedula) respuesta += `• **Cédula:** ${estudiante.cedula}\n`;
        if (estudiante.email) respuesta += `• **Email:** ${estudiante.email}\n`;
        if (perfil.curso) respuesta += `• **Curso:** ${perfil.curso.nombre}\n`;
        respuesta += `• **Estado:** ${estudiante.activo ? '✅ Activo' : '❌ Inactivo'}\n\n`;
        
        respuesta += `💰 **RESUMEN FINANCIERO**\n`;
        respuesta += `• **Total pagos:** ${perfil.resumen.totalPagos}\n`;
        respuesta += `• **Pagos completados:** ${perfil.resumen.pagosCompletados}\n`;
        respuesta += `• **Pagos pendientes:** ${perfil.resumen.pagosPendientes}\n`;
        respuesta += `• **Monto pagado:** $${perfil.resumen.montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${perfil.resumen.montoPendiente.toFixed(2)}\n\n`;
        
        respuesta += `📊 **RENDIMIENTO ACADÉMICO**\n`;
        respuesta += `• **Calificaciones:** ${perfil.resumen.totalCalificaciones}\n`;
        respuesta += `• **Promedio:** ${perfil.resumen.promedioNotas}/20\n`;
        respuesta += `• **Asistencia por unidad:** ${perfil.resumen.porcentajeAsistencia}%\n`;
        respuesta += `• **Unidades asistidas:** ${perfil.resumen.unidadesAsistidas}/${perfil.resumen.totalUnidades}\n\n`;
        
        if (perfil.asistenciasUnidades.unidades.length > 0) {
            respuesta += `📅 **ASISTENCIA POR UNIDAD:**\n`;
            perfil.asistenciasUnidades.unidades.forEach((unidad, i) => {
                if (i < 5) {
                    const estado = unidad.asistio ? '✅' : '❌';
                    respuesta += `${i+1}. ${estado} **${unidad.nombreUnidad}**\n`;
                }
            });
            if (perfil.asistenciasUnidades.unidades.length > 5) {
                respuesta += `... y ${perfil.asistenciasUnidades.unidades.length - 5} unidades más\n`;
            }
            respuesta += `\n`;
        }
        
        return respuesta;
    }

    async handleBusquedaEstudiante(entities, rawMessage) {
        if (!entities.nombre) {
            return {
                text: `👤 **¿Qué estudiante estás buscando?**\n\nPor favor, dime su **nombre completo**.\n\n💡 **Ejemplos:**\n• "estudiante **María González**"\n• "información de **Carlos Rodríguez**"`,
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    respuesta += `${i+1}. **${nombreCompleto}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré "${entities.nombre}".`,
                data: null
            };
        }
        
        if (estudiantesEncontrados.length === 1) {
            const { estudiante } = estudiantesEncontrados[0];
            const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
            const nombreCompleto = this.formatearNombreCompleto(estudiante);
            
            return {
                text: `✅ **Estudiante encontrado**\n\n👤 **${nombreCompleto}**\n📧 ${estudiante.email || 'Sin email'}\n📚 Curso: ${curso ? curso.nombre : 'No asignado'}\n📊 Estado: ${estudiante.activo ? 'Activo ✅' : 'Inactivo ❌'}\n\n💡 **Para más información:**\n• "perfil completo de ${nombreCompleto}"\n• "asistencias de ${nombreCompleto}"`,
                data: {
                    type: 'estudiante_info',
                    estudiante: estudiante,
                    curso: curso
                }
            };
        } else {
            let respuesta = `🔍 **Encontré ${estudiantesEncontrados.length} estudiantes similares:**\n\n`;
            
            estudiantesEncontrados.forEach((result, i) => {
                const { estudiante } = result;
                const nombreCompleto = this.formatearNombreCompleto(estudiante);
                const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                
                respuesta += `${i+1}. **${nombreCompleto}**\n`;
                respuesta += `   📚 ${curso ? curso.nombre : 'Sin curso'} | ${estudiante.activo ? '✅' : '❌'}\n`;
            });
            
            return {
                text: respuesta,
                data: {
                    type: 'multiple_estudiantes',
                    estudiantes: estudiantesEncontrados.map(r => r.estudiante)
                }
            };
        }
    }

    async handleBusquedaEstudiantesMultiple(entities) {
        let estudiantes = this.systemData.estudiantes;
        
        if (entities.estado) {
            estudiantes = estudiantes.filter(e => 
                entities.estado === 'activo' ? e.activo : !e.activo
            );
        }
        
        if (entities.curso) {
            const cursoMatch = this.systemData.cursos.find(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
            );
            
            if (cursoMatch) {
                estudiantes = estudiantes.filter(e => e.cursoId === cursoMatch.id);
            }
        }
        
        if (estudiantes.length === 0) {
            return {
                text: "👥 **No se encontraron estudiantes**\n\n💡 **Intenta con:**\n• \"estudiantes activos\"\n• \"estudiantes del curso de programación\"",
                data: null
            };
        }
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        
        let respuesta = `👥 **LISTA DE ESTUDIANTES**\n\n`;
        respuesta += `📊 **Estadísticas:**\n`;
        respuesta += `• **Total:** ${estudiantes.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n\n`;
        
        if (entities.curso) {
            respuesta += `📚 **Curso:** ${entities.curso}\n\n`;
        }
        
        respuesta += `**Primeros ${Math.min(10, estudiantes.length)} estudiantes:**\n`;
        
        estudiantes.slice(0, 10).forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅' : '❌'}\n`;
        });
        
        if (estudiantes.length > 10) {
            respuesta += `\n... y ${estudiantes.length - 10} estudiantes más\n`;
        }
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes',
                estudiantes: estudiantes,
                total: estudiantes.length,
                activos: estudiantesActivos
            }
        };
    }

    async handleEstudiantesPorCurso(entities) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver los estudiantes?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "estudiantes del curso de **programación**"\n• "alumnos de **matemáticas**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**`,
                data: null
            };
        }
        
        const estudiantesActivos = estudiantesCurso.filter(est => est.activo).length;
        
        let respuesta = `📚 **CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `👥 **ESTADÍSTICAS:**\n`;
        respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Inactivos:** ${estudiantesCurso.length - estudiantesActivos}\n\n`;
        
        respuesta += `**LISTA DE ESTUDIANTES:**\n`;
        
        estudiantesCurso.forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅ Activo' : '❌ Inactivo'}\n`;
        });
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes_curso',
                curso: curso,
                estudiantes: estudiantesCurso,
                total: estudiantesCurso.length,
                activos: estudiantesActivos
            }
        };
    }

    async handlePagosEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "💰 **¿De qué estudiante quieres ver los pagos?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"pagos de **Juan Pérez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const pagosEstudiante = this.systemData.pagos.filter(p => p.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (pagosEstudiante.length === 0) {
            return {
                text: `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay pagos registrados**`,
                data: {
                    type: 'pagos_estudiante',
                    estudiante: estudiante,
                    pagos: []
                }
            };
        }
        
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        
        const montoTotal = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        let respuesta = `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Total pagos:** ${pagosEstudiante.length}\n`;
        respuesta += `• **Completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Monto total:** $${montoTotal.toFixed(2)}\n`;
        respuesta += `• **Monto pagado:** $${montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${montoPendiente.toFixed(2)}\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'pagos_estudiante',
                estudiante: estudiante,
                pagos: pagosEstudiante,
                resumen: {
                    total: pagosEstudiante.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    montoTotal: montoTotal,
                    montoPagado: montoPagado,
                    montoPendiente: montoPendiente
                }
            }
        };
    }

    async handleCalificacionesEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "🎓 **¿De qué estudiante quieres ver las calificaciones?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"calificaciones de **Luis Gómez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const calificaciones = this.systemData.calificaciones.filter(c => c.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (calificaciones.length === 0) {
            return {
                text: `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay calificaciones registradas**`,
                data: {
                    type: 'calificaciones_estudiante',
                    estudiante: estudiante,
                    calificaciones: []
                }
            };
        }
        
        const promedio = calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length;
        const calificacionesAprobatorias = calificaciones.filter(c => (parseFloat(c.nota) || 0) >= 10).length;
        
        let respuesta = `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Total calificaciones:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedio.toFixed(2)}/20\n`;
        respuesta += `• **Aprobatorias:** ${calificacionesAprobatorias}\n`;
        respuesta += `• **Reprobatorias:** ${calificaciones.length - calificacionesAprobatorias}\n`;
        
        if (promedio >= 16) {
            respuesta += `\n🏆 **EXCELENTE RENDIMIENTO**\n`;
        } else if (promedio < 10) {
            respuesta += `\n⚠️ **RENDIMIENTO BAJO**\n`;
        }
        
        return {
            text: respuesta,
            data: {
                type: 'calificaciones_estudiante',
                estudiante: estudiante,
                calificaciones: calificaciones,
                estadisticas: {
                    promedio: promedio,
                    total: calificaciones.length,
                    aprobatorias: calificacionesAprobatorias
                }
            }
        };
    }

    async handleEstadisticasGenerales() {
        const { estudiantes, cursos, pagos, calificaciones } = this.systemData;
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        const pagosCompletados = pagos.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagos.filter(p => p.estado !== 'pagado');
        
        const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const totalPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioGeneral = calificaciones.length > 0 ? 
            (calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length).toFixed(2) : '0.00';
        
        const cursosActivos = cursos.filter(c => c.activo !== false).length;
        
        let totalUnidades = 0;
        let unidadesConRegistro = 0;
        let totalAsistencias = 0;
        let totalRegistrosAsistencia = 0;
        
        cursos.forEach(curso => {
            if (curso.unidades) {
                totalUnidades += curso.unidades.length;
                const asistenciasCurso = this.systemData.asistenciasUnidades.filter(a => a.cursoId === curso.id);
                if (asistenciasCurso.length > 0) {
                    unidadesConRegistro++;
                    totalRegistrosAsistencia += asistenciasCurso.length;
                    totalAsistencias += asistenciasCurso.filter(a => a.asistio).length;
                }
            }
        });
        
        const porcentajeAsistenciaTotal = totalRegistrosAsistencia > 0 ? 
            ((totalAsistencias / totalRegistrosAsistencia) * 100).toFixed(1) : '0';
        
        let respuesta = `📊 **ESTADÍSTICAS GENERALES**\n\n`;
        
        respuesta += `👥 **ESTUDIANTES**\n`;
        respuesta += `• **Total:** ${estudiantes.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Tasa de actividad:** ${((estudiantesActivos / estudiantes.length) * 100).toFixed(1)}%\n\n`;
        
        respuesta += `📚 **CURSOS**\n`;
        respuesta += `• **Total:** ${cursos.length}\n`;
        respuesta += `• **Activos:** ${cursosActivos}\n`;
        respuesta += `• **Total unidades:** ${totalUnidades}\n`;
        respuesta += `• **Unidades con registro:** ${unidadesConRegistro}\n\n`;
        
        respuesta += `📅 **ASISTENCIAS POR UNIDAD**\n`;
        respuesta += `• **Registros totales:** ${totalRegistrosAsistencia}\n`;
        respuesta += `• **Asistencias totales:** ${totalAsistencias}\n`;
        respuesta += `• **Porcentaje asistencia:** ${porcentajeAsistenciaTotal}%\n\n`;
        
        respuesta += `💰 **FINANZAS**\n`;
        respuesta += `• **Pagos registrados:** ${pagos.length}\n`;
        respuesta += `• **Pagos completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pagos pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Total recaudado:** $${totalRecaudado.toFixed(2)}\n`;
        respuesta += `• **Total pendiente:** $${totalPendiente.toFixed(2)}\n\n`;
        
        respuesta += `🎓 **RENDIMIENTO**\n`;
        respuesta += `• **Calificaciones registradas:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedioGeneral}/20\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'estadisticas_generales',
                estudiantes: {
                    total: estudiantes.length,
                    activos: estudiantesActivos
                },
                cursos: {
                    total: cursos.length,
                    activos: cursosActivos,
                    totalUnidades: totalUnidades,
                    unidadesConRegistro: unidadesConRegistro
                },
                asistencias: {
                    totalRegistros: totalRegistrosAsistencia,
                    totalAsistencias: totalAsistencias,
                    porcentaje: porcentajeAsistenciaTotal
                },
                finanzas: {
                    totalPagos: pagos.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    recaudado: totalRecaudado,
                    pendiente: totalPendiente
                },
                rendimiento: {
                    calificaciones: calificaciones.length,
                    promedio: promedioGeneral
                }
            }
        };
    }

    handleHelpCommand() {
        const comandos = [
            "**👥 ESTUDIANTES**",
            "• `perfil completo de [nombre]` - Información detallada",
            "• `estudiante [nombre]` - Buscar estudiante",
            "• `estudiantes activos` - Lista de estudiantes activos",
            "• `estudiantes del curso [nombre]` - Estudiantes por curso",
            "",
            "**💰 PAGOS**",
            "• `pagos de [nombre]` - Historial de pagos",
            "• `deudas del curso [nombre]` - Deudas por curso específico",
            "",
            "**📚 CURSOS**",
            "• `detalles del curso de [nombre]` - Información detallada del curso",
            "• `curso [nombre]` - Estudiantes del curso",
            "",
            "**🎓 ACADÉMICO**",
            "• `calificaciones de [nombre]` - Notas del estudiante",
            "• `asistencias de [nombre]` - Asistencia por unidad del estudiante",
            "• `asistencias del curso [nombre]` - Asistencias por unidad del curso",
            "",
            "**📄 CERTIFICADOS**",
            "• `certificados` - Menú de certificados",
            "• `generar 5 certificados con plantilla [nombre]` - Generar en lote",
            "• `hazme certificado del curso [nombre] usando la plantilla [nombre]` - Certificados por curso",
            "",
            "**📊 REPORTES**",
            "• `estadísticas` - Resumen del sistema",
            "",
            "**⚙️ SISTEMA**",
            "• `actualizar datos` - Refrescar información",
            "• `limpiar chat` - Borrar conversación",
            "• `ayuda` - Mostrar esta ayuda"
        ];
        
        return {
            text: `🤖 **AYUDA - COMANDOS DISPONIBLES**\n\n${comandos.join('\n')}\n\n💡 **Puedes usar lenguaje natural.**`,
            data: { type: 'help', comandos: comandos }
        };
    }

    handleClearChat() {
        setTimeout(() => {
            this.clearConversation();
        }, 100);
        
        return {
            text: "🧹 **Limpiando la conversación...**",
            data: null
        };
    }

    async handleRefreshData() {
        const loaded = await this.loadAllSystemData(true);
        
        return {
            text: `🔄 **DATOS ACTUALIZADOS**\n\nSe han cargado ${loaded} módulos.\n\nLa información está actualizada.`,
            data: { 
                type: 'refresh_data',
                modulosCargados: loaded,
                timestamp: new Date().toISOString()
            }
        };
    }

    async handleGeneralQuery(userMessage) {
        const lowerMessage = userMessage.toLowerCase().trim();
        
        const responses = {
            'hola': '¡Hola! 👋 Soy **Zeq**, tu asistente inteligente. ¿En qué puedo ayudarte?',
            'gracias': '¡De nada! 😊 Estoy aquí para ayudarte.',
            'qué puedes hacer': 'Puedo ayudarte con:\n👥 Gestión de estudiantes\n💰 Control de pagos\n📚 Cursos\n🎓 Académico (con asistencias por unidad)\n📄 Certificados automáticos\n📊 Reportes',
            'quién eres': 'Soy **Zeq**, tu asistente virtual especializado en gestión educativa. Versión 4.2.',
            'versión': '🤖 **Zeq Assistant - Versión 4.2**\n\nCon certificados automáticos y gestión de asistencias por unidad.'
        };
        
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage === key || lowerMessage.includes(key)) {
                return { text: response, data: null };
            }
        }
        
        const palabrasClave = ['estudiante', 'pago', 'curso', 'calificación', 'asistencia', 'certificado', 'unidad'];
        const tienePalabraClave = palabrasClave.some(palabra => lowerMessage.includes(palabra));
        
        if (tienePalabraClave) {
            return {
                text: `🤔 **Estoy analizando tu consulta**\n\nPara darte la mejor respuesta:\n\n💡 **Por favor, sé más específico:**\n• "curso(Programación)"\n• "perfil completo de **Nombre Apellido**"\n• "pagos pendientes de **María**"\n• "estudiantes del curso **programación**"\n• "asistencias del curso **matemáticas**"\n• "asistencias de **Juan Pérez**"\n• "generar 3 certificados con **plantilla**"\n\n🔍 **O usa:**\n• "ayuda" - para ver todos los comandos`,
                data: null
            };
        }
        
        return {
            text: `🤔 **He recibido tu mensaje**\n\nComo asistente inteligente, puedo ayudarte con:\n\n👥 **Estudiantes:** Información, búsqueda\n💰 **Pagos:** Historial, deudas\n📚 **Cursos:** Estudiantes, información detallada con **curso(nombre)**\n🎓 **Académico:** Calificaciones, asistencias **por unidad**\n📄 **Certificados:** Generación automática\n📊 **Reportes:** Estadísticas\n\n💡 **Ejemplos:**\n• "curso(Programación)"\n• "perfil completo de Juan Pérez"\n• "pagos pendientes"\n• "asistencias del curso matemáticas"\n• "asistencias de Ana López"\n• "estadísticas"\n• "generar 5 certificados"\n• "ayuda" para ver comandos`,
            data: null
        };
    }

    handleQuickAction(action) {
        if (action === 'ayuda') {
            const response = this.handleHelpCommand();
            this.addMessage(response.text, 'bot', response.data);
        }
    }

    showNotification(message) {
        try {
            let count = parseInt(this.elements.notificationCount.textContent || '0');
            count++;
            
            this.elements.notificationCount.textContent = count > 99 ? '99+' : count.toString();
            this.elements.notificationCount.style.display = 'flex';
            this.elements.notificationDot.style.display = 'block';
            
            this.elements.chatbotButton.classList.add('pulse');
            setTimeout(() => {
                this.elements.chatbotButton.classList.remove('pulse');
            }, 1500);
            
            if (!this.isOpen) {
                this.showToast(message, 'info', 3000);
            }
        } catch (error) {
            console.error('Error mostrando notificación:', error);
        }
    }

    hideNotification() {
        try {
            this.elements.notificationCount.style.display = 'none';
            this.elements.notificationDot.style.display = 'none';
            this.elements.notificationCount.textContent = '0';
        } catch (error) {
            console.error('Error ocultando notificación:', error);
        }
    }

    showToast(message, type = 'info', duration = 3000) {
        try {
            // MODIFICACIÓN: Limpiar timeout anterior si existe
            if (this.toastTimeout) {
                clearTimeout(this.toastTimeout);
                this.toastTimeout = null;
            }
            
            let toastContainer = document.getElementById('zeqToastContainer');
            if (!toastContainer) {
                toastContainer = document.createElement('div');
                toastContainer.id = 'zeqToastContainer';
                toastContainer.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 1000000;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                `;
                document.body.appendChild(toastContainer);
            }
            
            const toastId = 'toast-' + Date.now();
            const colors = {
                success: '#4CAF50',
                error: '#f44336',
                warning: '#ff9800',
                info: '#2196F3'
            };
            
            const toast = document.createElement('div');
            toast.id = toastId;
            toast.style.cssText = `
                background: ${colors[type] || colors.info};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideInRight 0.3s ease;
                max-width: 350px;
                font-size: 14px;
                line-height: 1.4;
                display: flex;
                align-items: center;
                gap: 10px;
            `;
            
            const icons = {
                success: '✅',
                error: '❌',
                warning: '⚠️',
                info: 'ℹ️'
            };
            
            toast.innerHTML = `
                <span style="font-size: 16px;">${icons[type] || '💬'}</span>
                <span>${message}</span>
            `;
            
            toastContainer.appendChild(toast);
            
            // MODIFICACIÓN: Configurar timeout para quitar el toast
            this.toastTimeout = setTimeout(() => {
                const toastEl = document.getElementById(toastId);
                if (toastEl) {
                    toastEl.style.animation = 'slideOutRight 0.3s ease';
                    setTimeout(() => {
                        if (toastEl.parentNode) {
                            toastEl.parentNode.removeChild(toastEl);
                        }
                        this.toastTimeout = null;
                    }, 300);
                }
            }, duration);
            
            if (!document.getElementById('zeqToastAnimations')) {
                const style = document.createElement('style');
                style.id = 'zeqToastAnimations';
                style.textContent = `
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                    
                    @keyframes slideOutRight {
                        from {
                            transform: translateX(0);
                            opacity: 1;
                        }
                        to {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }
            
        } catch (error) {
            console.error('Error mostrando toast:', error);
        }
    }

    showWelcomeMessage() {
        // MODIFICACIÓN: Mensaje de bienvenida más corto
        const welcomeMessage = `🤖 **¡HOLA! SOY ZEQ - VERSIÓN 4.2** 

✨ **Puedo ayudarte con:**
✅ **Estudiantes** - Búsqueda y perfiles completos
✅ **Cursos** - Información detallada y asistencias por unidad
✅ **Pagos** - Historial y deudas pendientes
✅ **Certificados** - Generación automática y por curso
✅ **Reportes** - Estadísticas generales

💡 **Ejemplos:**
• "curso(Programación)"
• "perfil completo de María González"
• "pagos pendientes"
• "asistencias del curso matemáticas"
• "generar 5 certificados"

¿En qué puedo ayudarte hoy?`;
        
        this.addMessage(welcomeMessage, 'bot', { type: 'welcome' });
        this.hasShownWelcome = true;
    }

    addMessage(text, sender, data = null) {
        try {
            const { chatMessages } = this.elements;
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            
            const time = new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
            
            let messageContent = this.formatMessage(text);
            
            if (data) {
                messageContent += this.formatData(data);
            }
            
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${messageContent}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
            
            chatMessages.appendChild(messageDiv);
            this.scrollToBottom();
            
            this.conversationHistory.push({
                text,
                sender,
                timestamp: new Date().toISOString(),
                data: data
            });
            
            this.saveConversationHistory();
            
            return messageDiv;
        } catch (error) {
            console.error('Error agregando mensaje:', error);
            return null;
        }
    }

    updateLoadingMessage(messageElement, newText) {
        try {
            const messageText = messageElement.querySelector('.message-text');
            if (messageText) {
                messageText.innerHTML = this.formatMessage(newText);
            }
        } catch (error) {
            console.error('Error actualizando mensaje:', error);
        }
    }

    formatMessage(text) {
        try {
            let formatted = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            formatted = formatted.replace(/\n/g, '<br>');
            formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
            return formatted;
        } catch (error) {
            return text.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        }
    }

    formatData(data) {
        if (!data) return '';
        
        try {
            let html = '<div class="message-data">';
            
            switch(data.type) {
                case 'curso_detalle':
                    const curso = data.curso;
                    const estadisticas = data.estadisticas;
                    html += `
                        <div class="data-card">
                            <h4>📊 Estadísticas del Curso</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${estadisticas.estudiantes}</div>
                                    <div class="stat-label">Estudiantes</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">$${estadisticas.recaudado.toFixed(0)}</div>
                                    <div class="stat-label">Recaudado</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${estadisticas.promedioCalificaciones.toFixed(1)}</div>
                                    <div class="stat-label">Promedio</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'perfil_completo':
                    const perfil = data.perfil;
                    html += `
                        <div class="data-card">
                            <h4>📊 Resumen del Perfil</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.pagosCompletados}</div>
                                    <div class="stat-label">Pagos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.unidadesAsistidas}/${perfil.resumen.totalUnidades}</div>
                                    <div class="stat-label">Asistencia</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.promedioNotas}</div>
                                    <div class="stat-label">Promedio</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'multiple_estudiantes':
                    html += `
                        <div class="data-card">
                            <h4>👥 Estudiantes Encontrados</h4>
                            <div class="student-list">
                                ${data.estudiantes.slice(0, 5).map((est, i) => `
                                    <div class="student-item">
                                        <div class="student-info">
                                            <div class="student-name">${this.formatearNombreCompleto(est)}</div>
                                            <div class="student-details">ID: ${est.id || 'N/A'}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'estadisticas_generales':
                    html += `
                        <div class="data-card">
                            <h4>📈 Métricas Clave</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${data.estudiantes.total}</div>
                                    <div class="stat-label">Estudiantes</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${data.cursos.total}</div>
                                    <div class="stat-label">Cursos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">$${data.finanzas.recaudado.toFixed(0)}</div>
                                    <div class="stat-label">Recaudado</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'menu_certificados':
                    if (data.plantillas && data.plantillas.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>📄 Plantillas Disponibles</h4>
                                <div class="student-list">
                                    ${data.plantillas.slice(0, 5).map((plantilla, i) => `
                                        <div class="student-item">
                                            <div class="student-info">
                                                <div class="student-name">${plantilla.nombre}</div>
                                                <div class="student-details">${plantilla.campos ? plantilla.campos.length : 0} campos</div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                        </div>
                        `;
                    }
                    break;
                    
                case 'asistencias_curso':
                    if (data.estadisticas && data.estadisticas.unidades.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>📊 Asistencia por Unidad</h4>
                                <div class="stats-grid">
                                    <div class="stat-item">
                                        <div class="stat-value">${data.estadisticas.asistenciaPromedio}%</div>
                                        <div class="stat-label">Asistencia</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.estadisticas.unidadesConDatos}</div>
                                        <div class="stat-label">Unidades</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.totalEstudiantes}</div>
                                        <div class="stat-label">Estudiantes</div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }
                    break;
            }
            
            html += '</div>';
            return html;
        } catch (error) {
            return '';
        }
    }

    setupDragAndDrop() {
        const { chatbotButton, chatbotHeader } = this.elements;
        
        let startX, startY, initialX, initialY;
        
        chatbotButton.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = chatbotButton.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            chatbotButton.classList.add('dragging');
            e.preventDefault();
        });
        
        chatbotHeader.addEventListener('mousedown', (e) => {
            if (e.target.closest('.header-btn') || e.target.closest('.chatbot-close')) {
                return;
            }
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = this.elements.chatbotModal.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            if (this.isOpen) {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                const maxX = window.innerWidth - this.elements.chatbotModal.offsetWidth;
                const maxY = window.innerHeight - 60;
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.elements.chatbotModal.style.right = 'auto';
                this.elements.chatbotModal.style.bottom = 'auto';
                this.elements.chatbotModal.style.left = clampedX + 'px';
                this.elements.chatbotModal.style.top = clampedY + 'px';
            } else {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                const maxX = window.innerWidth - chatbotButton.offsetWidth;
                const maxY = window.innerHeight - chatbotButton.offsetHeight;
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.updatePosition(clampedX, clampedY);
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
                chatbotButton.classList.remove('dragging');
                this.savePosition();
            }
        });
    }

    updatePosition(x, y) {
        this.elements.chatbotContainer.style.left = x + 'px';
        this.elements.chatbotContainer.style.bottom = 'auto';
        this.elements.chatbotContainer.style.top = y + 'px';
        this.elements.chatbotContainer.style.right = 'auto';
    }

    savePosition() {
        try {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const position = {
                x: rect.left,
                y: rect.top,
                timestamp: Date.now()
            };
            localStorage.setItem('zeq_assistant_position', JSON.stringify(position));
        } catch (error) {
            console.error('Error guardando posición:', error);
        }
    }

    loadPosition() {
        try {
            const saved = localStorage.getItem('zeq_assistant_position');
            if (saved) {
                const position = JSON.parse(saved);
                
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;
                
                if (position.x >= 0 && position.x <= windowWidth - 100 && 
                    position.y >= 0 && position.y <= windowHeight - 100) {
                    this.updatePosition(position.x, position.y);
                    return;
                }
            }
        } catch (error) {
            console.error('Error cargando posición:', error);
        }
        
        this.setDefaultPosition();
    }

    setDefaultPosition() {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        const x = windowWidth - 100;
        const y = windowHeight - 100;
        
        this.updatePosition(x, y);
    }

    toggleChatbot() {
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        try {
            this.isOpen = true;
            this.elements.chatbotModal.classList.add('active');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-times"></i>';
            this.elements.chatbotButton.title = 'Cerrar Zeq';
            this.elements.chatInput.focus();
            this.hideNotification();
            this.scrollToBottom();
            
            // MODIFICACIÓN: Mostrar mensaje de bienvenida solo cuando se abre por primera vez
            if (!this.hasShownWelcome && this.conversationHistory.length === 0) {
                setTimeout(() => {
                    this.showWelcomeMessage();
                }, 300);
            }
        } catch (error) {
            console.error('Error abriendo chatbot:', error);
        }
    }

    closeChatbot() {
        try {
            this.isOpen = false;
            this.elements.chatbotModal.classList.remove('active');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-robot"></i>';
            this.elements.chatbotButton.title = 'Abrir Zeq Assistant';
            this.hideTypingIndicator();
        } catch (error) {
            console.error('Error cerrando chatbot:', error);
        }
    }

    showTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.add('active');
            this.scrollToBottom();
        } catch (error) {
            console.error('Error mostrando indicador de escritura:', error);
        }
    }

    hideTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.remove('active');
        } catch (error) {
            console.error('Error ocultando indicador de escritura:', error);
        }
    }

    scrollToBottom() {
        try {
            const { chatMessages } = this.elements;
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        } catch (error) {
            console.error('Error desplazando al fondo:', error);
        }
    }

    async sendMessage() {
        try {
            const { chatInput, sendButton } = this.elements;
            const message = chatInput.value.trim();
            
            if (!message) return;
            
            if (this.currentProcessing) {
                this.currentProcessing.cancel = true;
                this.currentProcessing = null;
            }
            
            const originalValue = chatInput.value;
            chatInput.value = '';
            chatInput.disabled = true;
            sendButton.disabled = true;
            
            chatInput.style.height = 'auto';
            
            this.addMessage(originalValue, 'user');
            this.showTypingIndicator();
            
            const esRespuestaCertificado = this.isEsperandoRespuestaCertificado || this.isEsperandoOpcionFinal;
            
            if (esRespuestaCertificado) {
                const response = await this.analyzeAndRespond(originalValue);
                this.hideTypingIndicator();
                this.addMessage(response.text, 'bot', response.data);
            } else {
                const timeoutPromise = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Timeout')), 30000)
                );
                
                try {
                    const response = await Promise.race([
                        this.analyzeAndRespond(originalValue),
                        timeoutPromise
                    ]);
                    
                    this.hideTypingIndicator();
                    this.addMessage(response.text, 'bot', response.data);
                    
                } catch (error) {
                    console.error('Error procesando mensaje:', error);
                    this.hideTypingIndicator();
                    
                    const errorMessage = error.message === 'Timeout' ?
                        `⏱️ **Tiempo de espera agotado**\n\nInténtalo de nuevo.` :
                        `❌ **Error**\n\n${error.message}`;
                    
                    this.addMessage(errorMessage, 'bot', { type: 'error' });
                }
            }
            
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.focus();
            
        } catch (error) {
            console.error('Error en sendMessage:', error);
            this.elements.chatInput.disabled = false;
            this.elements.sendButton.disabled = false;
            this.hideTypingIndicator();
        }
    }

    clearConversation() {
        if (confirm('¿Estás seguro de que quieres limpiar toda la conversación?')) {
            try {
                this.elements.chatMessages.innerHTML = '';
                this.conversationHistory = [];
                this.saveConversationHistory();
                // MODIFICACIÓN: Restablecer el flag para que se muestre el mensaje de bienvenida al abrir
                this.hasShownWelcome = false;
                this.showToast('Conversación limpiada', 'success', 3000);
            } catch (error) {
                console.error('Error limpiando conversación:', error);
                this.showToast('Error', 'error', 3000);
            }
        }
    }

    saveConversationHistory() {
        try {
            if (this.conversationHistory.length > 100) {
                this.conversationHistory = this.conversationHistory.slice(-100);
            }
            
            localStorage.setItem('zeq_conversation_history', JSON.stringify(this.conversationHistory));
        } catch (error) {
            console.error('Error guardando historial:', error);
        }
    }

    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('zeq_conversation_history');
            if (saved) {
                this.conversationHistory = JSON.parse(saved) || [];
                
                const recentMessages = this.conversationHistory.slice(-20);
                recentMessages.forEach(msg => {
                    if (msg.sender === 'user' || msg.sender === 'bot') {
                        this.addMessage(msg.text, msg.sender, msg.data);
                    }
                });
                
                // MODIFICACIÓN: Verificar si ya se mostró un mensaje de bienvenida
                if (this.conversationHistory.length > 0) {
                    this.hasShownWelcome = true;
                }
            }
        } catch (error) {
            console.error('Error cargando historial:', error);
            this.conversationHistory = [];
        }
    }

    decryptData(encryptedData) {
        try {
            if (typeof CryptoJS === 'undefined') {
                try {
                    return atob(encryptedData);
                } catch {
                    return encryptedData;
                }
            }
            
            const bytes = CryptoJS.AES.decrypt(encryptedData, "inventory-system-secure-key-2024");
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            
            if (!decrypted) {
                return encryptedData;
            }
            
            return decrypted;
        } catch (error) {
            return encryptedData || '[]';
        }
    }

    encryptData(data) {
        if (typeof CryptoJS !== 'undefined') {
            return CryptoJS.AES.encrypt(data, "inventory-system-secure-key-2024").toString();
        }
        return data;
    }

    handleResize() {
        if (!this.isOpen) {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;
            
            if (rect.left < 0 || rect.top < 0 || 
                rect.left > windowWidth - 50 || rect.top > windowHeight - 50) {
                this.setDefaultPosition();
            }
        }
    }

    getCertificadosDesdeStorage() {
        try {
            const encrypted = localStorage.getItem('inventory_certificados');
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo certificados:', error);
        }
        return [];
    }

    saveCertificadosToStorage(certificados) {
        try {
            localStorage.setItem('inventory_certificados', 
                this.encryptData(JSON.stringify(certificados)));
        } catch (error) {
            console.error('Error guardando certificados:', error);
        }
    }
}

function initializeZeq() {
    try {
        if (window.zeqAssistant) {
            return window.zeqAssistant;
        }
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.zeqAssistant = new ZeqAssistant();
            });
        } else {
            window.zeqAssistant = new ZeqAssistant();
        }
        
        window.ZeqAPI = {
            toggle: () => window.zeqAssistant?.toggleChatbot(),
            open: () => window.zeqAssistant?.openChatbot(),
            close: () => window.zeqAssistant?.closeChatbot(),
            sendMessage: (msg) => {
                if (window.zeqAssistant && msg) {
                    window.zeqAssistant.elements.chatInput.value = msg;
                    window.zeqAssistant.sendMessage();
                }
            },
            refreshData: () => window.zeqAssistant?.loadAllSystemData(true),
            generarCertificadosCurso: (curso, plantilla) => {
                if (window.zeqAssistant) {
                    window.zeqAssistant.handleCertificadosPorCurso(
                        { curso, plantilla },
                        `hazme certificado del curso ${curso} usando la plantilla ${plantilla}`
                    );
                }
            }
        };
        
        return window.zeqAssistant;
    } catch (error) {
        console.error('Error inicializando Zeq Assistant:', error);
        return null;
    }
}

if (!window.ZEQ_DISABLE_AUTO_INIT) {
    initializeZeq();
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ZeqAssistant, initializeZeq };
}