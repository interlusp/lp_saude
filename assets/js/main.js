/**
 * MAIN.JS - Script principal da Landing Page
 * Responsável por: navegação, formulários, animações, contadores
 */

class LandingPageController {
    constructor() {
        this.initializeApp();
        this.setupEventListeners();
        this.setupAnimations();
        this.setupCountdown();
        this.setupStatsCounters();
    }

    initializeApp() {
        console.log('🚀 Landing Page Bradesco Saúde inicializada');
        
        // Configurações iniciais
        this.config = {
            whatsappNumber: '5521999999999',
            emailAPI: './api/webhook.php',
            scrollOffset: 80,
            animationDelay: 100
        };

        // Estado da aplicação
        this.state = {
            formSubmitted: false,
            chatOpen: false,
            currentSection: 'hero'
        };
    }

    setupEventListeners() {
        // Formulário principal
        const leadForm = document.getElementById('leadForm');
        if (leadForm) {
            leadForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Navegação
        document.addEventListener('scroll', () => this.handleScroll());
        
        // Botões CTA
        document.querySelectorAll('[onclick*="openWhatsApp"]').forEach(btn => {
            btn.addEventListener('click', () => this.openWhatsApp());
        });

        document.querySelectorAll('[onclick*="scrollToForm"]').forEach(btn => {
            btn.addEventListener('click', () => this.scrollToForm());
        });

        // Mobile menu
        this.setupMobileMenu();
        
        // Máscaras de input
        this.setupInputMasks();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        if (this.state.formSubmitted) {
            this.showNotification('Você já enviou uma solicitação!', 'warning');
            return;
        }

        const formData = this.getFormData();
        
        if (this.validateForm(formData)) {
            this.submitForm(formData);
        }
    }

    getFormData() {
        return {
            nome: document.getElementById('nome')?.value,
            email: document.getElementById('email')?.value,
            telefone: document.getElementById('telefone')?.value,
            empresa: document.getElementById('empresa')?.value,
            funcionarios: document.getElementById('funcionarios')?.value,
            timestamp: new Date().toISOString(),
            source: 'landing-page-bradesco'
        };
    }

    validateForm(data) {
        const errors = [];
        
        if (!data.nome || data.nome.length < 2) {
            errors.push('Nome deve ter pelo menos 2 caracteres');
        }
        
        if (!this.isValidEmail(data.email)) {
            errors.push('Email inválido');
        }
        
        if (!data.telefone || data.telefone.length < 10) {
            errors.push('Telefone inválido');
        }
        
        if (!data.empresa) {
            errors.push('Nome da empresa é obrigatório');
        }
        
        if (!data.funcionarios) {
            errors.push('Selecione o número de funcionários');
        }
        
        if (errors.length > 0) {
            this.showNotification(errors.join(', '), 'error');
            return false;
        }
        
        return true;
    }

    async submitForm(formData) {
        try {
            this.setLoadingState(true);
            
            // Enviar para API
            const response = await fetch(this.config.emailAPI, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                this.handleFormSuccess(formData);
            } else {
                throw new Error('Erro no servidor');
            }
            
        } catch (error) {
            console.error('Erro ao enviar formulário:', error);
            this.showNotification('Erro ao enviar. Tente novamente.', 'error');
        } finally {
            this.setLoadingState(false);
        }
    }

    handleFormSuccess(formData) {
        this.state.formSubmitted = true;
        
        // Limpar formulário
        document.getElementById('leadForm').reset();
        
        // Mostrar sucesso
        this.showNotification('Proposta enviada com sucesso! Nossa equipe entrará em contato em breve.', 'success');
        
        // Redirecionar para WhatsApp após 2 segundos
        setTimeout(() => {
            const message = `Olá! Acabei de solicitar uma proposta pelo site. Meu nome é ${formData.nome}, da empresa ${formData.empresa}. Gostaria de mais informações.`;
            this.openWhatsAppWithMessage(message);
        }, 2000);
        
        // Analytics
        this.trackEvent('form_submission', formData);
    }

    openWhatsApp(customMessage = '') {
        const message = customMessage || 'Olá! Vim do site e gostaria de informações sobre planos de saúde empresariais da Bradesco.';
        this.openWhatsAppWithMessage(message);
    }

    openWhatsAppWithMessage(message) {
        const url = `https://wa.me/${this.config.whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
        
        // Analytics
        this.trackEvent('whatsapp_click', { message });
    }

    scrollToForm() {
        const formElement = document.getElementById('leadForm');
        if (formElement) {
            const offsetTop = formElement.offsetTop - this.config.scrollOffset;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    }

    setupAnimations() {
        // Intersection Observer para animações on scroll
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observar elementos com classe animate-on-scroll
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }

    setupCountdown() {
        // Countdown para 3 dias a partir de agora
        const targetTime = new Date().getTime() + (3 * 24 * 60 * 60 * 1000);
        
        const updateCountdown = () => {
            const now = new Date().getTime();
            const timeLeft = targetTime - now;
            
            if (timeLeft > 0) {
                const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
                const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
                
                document.getElementById('days').textContent = days.toString().padStart(2, '0');
                document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
                document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            }
        };
        
        updateCountdown();
        setInterval(updateCountdown, 60000);
    }

    setupStatsCounters() {
        const counters = document.querySelectorAll('.stat-counter');
        
        const animateCounter = (counter) => {
            const target = parseInt(counter.dataset.count);
            const increment = target / 100;
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                counter.textContent = Math.floor(current);
            }, 20);
        };
        
        // Intersection Observer para contadores
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.animated) {
                    animateCounter(entry.target);
                    entry.target.dataset.animated = 'true';
                }
            });
        });
        
        counters.forEach(counter => counterObserver.observe(counter));
    }

    setupInputMasks() {
        // Máscara para telefone
        const phoneInput = document.getElementById('telefone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                
                if (value.length >= 11) {
                    value = value.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, '($1) $2 $3-$4');
                } else if (value.length >= 10) {
                    value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
                }
                
                e.target.value = value;
            });
        }
    }

    setupMobileMenu() {
        // Implementar menu mobile se necessário
        const navbar = document.getElementById('navbar');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    handleScroll() {
        // Parallax e outros efeitos baseados em scroll
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.parallax');
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.5;
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    }

    setLoadingState(loading) {
        const submitBtn = document.querySelector('#leadForm button[type="submit"]');
        if (submitBtn) {
            if (loading) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Enviando...';
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-3"></i>Receber Proposta Agora';
            }
        }
    }

    showNotification(message, type = 'info') {
        // Criar notificação toast
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="flex items-center p-4 rounded-lg shadow-lg">
                <i class="fas ${this.getNotificationIcon(type)} mr-3"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-auto">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remover após 5 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    trackEvent(eventName, data) {
        // Google Analytics ou outra ferramenta de tracking
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, data);
        }
        
        console.log(`📊 Evento: ${eventName}`, data);
    }
}

// Inicializar aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.landingPageApp = new LandingPageController();
});

// Exportar funções globais para compatibilidade
window.openWhatsApp = () => window.landingPageApp.openWhatsApp();
window.scrollToForm = () => window.landingPageApp.scrollToForm();