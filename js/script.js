// ==========================================
// EMAILJS CONFIGURATION
// ==========================================

// ВАЖНО: Замените эти значения на свои из EmailJS Dashboard
// Подробная инструкция в файле EMAILJS_SETUP.md
const EMAILJS_SERVICE_ID = 'service_abc1234';      // ID сервиса EmailJS
const EMAILJS_TEMPLATE_ID = 'template_xyz5678';    // ID шаблона письма
const EMAILJS_PUBLIC_KEY = '8ZlFQ9Y8R0SnRkaBK';      // Публичный ключ

// ==========================================
// LANGUAGE SYSTEM
// ==========================================

let currentLanguage = 'uk'; // По умолчанию украинский

// Определение языка по геолокации
async function detectLanguageByLocation() {
    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        const country = data.country_code;
        
        // Определяем язык на основе страны
        if (country === 'FR') {
            return 'fr';
        } else if (country === 'UA') {
            return 'uk';
        } else if (['US', 'GB', 'CA', 'AU'].includes(country)) {
            return 'en';
        }
        
        return 'en';
    } catch (error) {
        console.log('Could not detect location, using browser language');
        
        // Fallback на язык браузера
        const browserLang = navigator.language || navigator.userLanguage;
        if (browserLang.startsWith('fr')) return 'fr';
        if (browserLang.startsWith('uk') || browserLang.startsWith('ru')) return 'uk';
        return 'en';
    }
}

// Функция смены языка
function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('selectedLanguage', lang);
    
    // Обновляем все элементы с атрибутом data-lang
    document.querySelectorAll('[data-lang]').forEach(element => {
        const key = element.getAttribute('data-lang');
        if (translations[lang] && translations[lang][key]) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.hasAttribute('placeholder')) {
                    element.placeholder = translations[lang][key];
                }
            } else {
                element.textContent = translations[lang][key];
            }
        }
    });
    
    // Обновляем placeholder для textarea отдельно
    const messageTextarea = document.getElementById('message');
    if (messageTextarea && translations[lang]['form_placeholder']) {
        messageTextarea.placeholder = translations[lang]['form_placeholder'];
    }
    
    // Обновляем активную кнопку языка
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-lang-code') === lang) {
            btn.classList.add('active');
        }
    });
    
    // Обновляем язык HTML
    document.documentElement.lang = lang;
}

// Инициализация языковой системы
async function initLanguageSystem() {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    
    if (savedLanguage) {
        changeLanguage(savedLanguage);
    } else {
        const detectedLang = await detectLanguageByLocation();
        changeLanguage(detectedLang);
    }
    
    // Добавляем обработчики на кнопки языков
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const lang = this.getAttribute('data-lang-code');
            changeLanguage(lang);
        });
    });
}

// ==========================================
// SMOOTH SCROLLING
// ==========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==========================================
// FORM SUBMISSION WITH EMAILJS
// ==========================================

document.getElementById('contactForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitButton = this.querySelector('.submit-button');
    const formStatus = document.getElementById('formStatus');
    
    // Проверка настройки EmailJS
    if (EMAILJS_SERVICE_ID === 'your_service_id') {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ EmailJS не настроен! См. инструкцию в script.js';
        console.error('⚠️ ВАЖНО: Настройте EmailJS! См. EMAILJS_SETUP.md');
        return;
    }
    
    // Отключаем кнопку во время отправки
    submitButton.disabled = true;
    submitButton.textContent = currentLanguage === 'uk' ? 'Відправка...' : 
                               currentLanguage === 'fr' ? 'Envoi...' : 'Sending...';
    
    // Получаем текст выбранной услуги
    const serviceSelect = document.getElementById('service');
    const selectedServiceText = serviceSelect.options[serviceSelect.selectedIndex].text;
    
    // Собираем данные формы
    const formData = {
        name: document.getElementById('name').value,
        company: document.getElementById('company').value || 'Не указана',
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value || 'Не указан',
        service: selectedServiceText || 'Не выбрана',
        message: document.getElementById('message').value,
        language: currentLanguage === 'uk' ? 'Украинский' : 
                 currentLanguage === 'fr' ? 'Французский' : 'Английский',
        date: new Date().toLocaleString('uk-UA')
    };
    
    try {
        // Отправляем через EmailJS
        const response = await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            formData,
            EMAILJS_PUBLIC_KEY
        );
        
        if (response.status === 200) {
            // Успешная отправка
            formStatus.className = 'form-status success';
            formStatus.textContent = translations[currentLanguage]['form_success'];
            this.reset();
            
            // Скрываем сообщение через 5 секунд
            setTimeout(() => {
                formStatus.style.display = 'none';
            }, 5000);
        }
    } catch (error) {
        console.error('EmailJS Error:', error);
        // Ошибка отправки
        formStatus.className = 'form-status error';
        formStatus.textContent = translations[currentLanguage]['form_error'];
    }
    
    // Включаем кнопку обратно
    submitButton.disabled = false;
    submitButton.textContent = translations[currentLanguage]['form_submit'];
});

// ==========================================
// HEADER SCROLL EFFECT
// ==========================================

let lastScroll = 0;
const header = document.querySelector('header');

window.addEventListener('scroll', function() {
    const currentScroll = window.scrollY;

    if (currentScroll > 100) {
        header.style.background = 'rgba(15, 23, 34, 0.98)';
        header.style.boxShadow = '0 5px 30px rgba(79, 195, 195, 0.2)';
    } else {
        header.style.background = 'rgba(15, 23, 34, 0.95)';
        header.style.boxShadow = 'none';
    }

    lastScroll = currentScroll;
});

// ==========================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ==========================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '0';
            entry.target.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                entry.target.style.transition = 'all 0.6s ease';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, 100);
            
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .tech-card, .portfolio-card, .process-step, .benefit-card').forEach(element => {
    observer.observe(element);
});

// ==========================================
// PREVENT HORIZONTAL SCROLL ON MOBILE
// ==========================================

document.addEventListener('touchmove', function(event) {
    if (event.scale !== 1) {
        event.preventDefault();
    }
}, { passive: false });

// ==========================================
// SERVICE CARD INTERACTION
// ==========================================

const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
    card.addEventListener('click', function() {
        serviceCards.forEach(c => c.classList.remove('active'));
        this.classList.add('active');
    });
});

// ==========================================
// PORTFOLIO CARD CLICK
// ==========================================

const portfolioCards = document.querySelectorAll('.portfolio-card');
portfolioCards.forEach(card => {
    card.addEventListener('click', function() {
        const industry = this.querySelector('h4').textContent;
        console.log(`Клік на галузь: ${industry}`);
    });
});

// ==========================================
// FORM VALIDATION
// ==========================================

const form = document.getElementById('contactForm');
const inputs = form.querySelectorAll('input[required], textarea[required]');

inputs.forEach(input => {
    input.addEventListener('blur', function() {
        if (!this.value.trim()) {
            this.style.borderColor = 'rgba(255, 100, 100, 0.5)';
        } else {
            this.style.borderColor = 'rgba(79, 195, 195, 0.2)';
        }
    });

    input.addEventListener('input', function() {
        if (this.value.trim()) {
            this.style.borderColor = 'rgba(79, 195, 195, 0.4)';
        }
    });
});

// Email валідація
const emailInput = document.getElementById('email');
emailInput.addEventListener('blur', function() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.value)) {
        this.style.borderColor = 'rgba(255, 100, 100, 0.5)';
    } else {
        this.style.borderColor = 'rgba(79, 195, 195, 0.4)';
    }
});

// ==========================================
// ТЕХНОЛОГІЯ HIGHLIGHT
// ==========================================

const techCards = document.querySelectorAll('.tech-card');
techCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.05)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// ==========================================
// CONSOLE MESSAGE
// ==========================================

console.log('%c DataInsight Pro ', 'background: #4fc3c3; color: #0f1722; font-size: 20px; font-weight: bold; padding: 10px;');
console.log('%c Професійна бізнес-аналітика для вашого бізнесу ', 'color: #4fc3c3; font-size: 14px;');
console.log('%c 📊 Power BI | Tableau | Business Intelligence ', 'color: #d4a574; font-size: 12px;');

// ==========================================
// INIT
// ==========================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('✅ Сайт завантажено успішно');
    
    // Инициализируем языковую систему
    await initLanguageSystem();
    
    // Проверка доступности всех элементов
    const requiredElements = ['contactForm', 'header', 'nav'];
    requiredElements.forEach(id => {
        if (!document.getElementById(id) && !document.querySelector(id)) {
            console.warn(`⚠️ Элемент ${id} не знайдено`);
        }
    });
    
    // Проверка настройки EmailJS
    if (EMAILJS_SERVICE_ID === 'your_service_id') {
        console.warn('⚠️ ВАЖНО: Настройте EmailJS в script.js!');
        console.log('%c 📧 ИНСТРУКЦИЯ ПО НАСТРОЙКЕ EMAILJS:', 'color: #4fc3c3; font-size: 14px; font-weight: bold;');
        console.log('1. Зарегистрируйтесь на https://www.emailjs.com');
        console.log('2. Подключите Gmail (Add New Service → Gmail)');
        console.log('3. Создайте Email Template');
        console.log('4. Скопируйте Service ID, Template ID и Public Key');
        console.log('5. Замените значения в начале script.js');
        console.log('6. Подробная инструкция: EMAILJS_SETUP.md');
    } else {
        console.log('✅ EmailJS настроен!');
    }
});