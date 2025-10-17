// Основные функции для сайта автосервиса
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Инициализация всех компонентов
    initPhoneMask();
    initDateRestrictions();
    initServiceSelection();
    initFormValidation();
    initScrollAnimations();
    initAdminFeatures();
}

// Маска для телефона
function initPhoneMask() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.startsWith('7') || value.startsWith('8')) {
                value = value.substring(1);
            }
            
            let formattedValue = '+7 (';
            
            if (value.length > 0) {
                formattedValue += value.substring(0, 3);
            }
            if (value.length > 3) {
                formattedValue += ') ' + value.substring(3, 6);
            }
            if (value.length > 6) {
                formattedValue += '-' + value.substring(6, 8);
            }
            if (value.length > 8) {
                formattedValue += '-' + value.substring(8, 10);
            }
            
            e.target.value = formattedValue;
        });
    });
}

// Ограничения по дате для формы записи
function initDateRestrictions() {
    const dateInput = document.getElementById('preferred_date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        
        // Максимальная дата - 3 месяца вперед
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        dateInput.max = maxDate.toISOString().split('T')[0];
    }
}

// Обработка выбора услуги
function initServiceSelection() {
    const serviceSelect = document.getElementById('service_id');
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedService = urlParams.get('service');
    
    if (serviceSelect && preselectedService) {
        serviceSelect.value = preselectedService;
    }
}

// Валидация форм
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
                showNotification('Пожалуйста, заполните все обязательные поля правильно', 'error');
            }
        });
    });
}

function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            markFieldInvalid(field);
            isValid = false;
        } else {
            markFieldValid(field);
        }
    });
    
    // Валидация email
    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value)) {
            markFieldInvalid(emailField);
            isValid = false;
        }
    }
    
    // Валидация телефона
    const phoneField = form.querySelector('input[type="tel"]');
    if (phoneField && phoneField.value) {
        const phoneDigits = phoneField.value.replace(/\D/g, '');
        if (phoneDigits.length !== 11) {
            markFieldInvalid(phoneField);
            isValid = false;
        }
    }
    
    return isValid;
}

function markFieldInvalid(field) {
    field.style.borderColor = '#e74c3c';
    field.parentElement.classList.add('error');
}

function markFieldValid(field) {
    field.style.borderColor = '#27ae60';
    field.parentElement.classList.remove('error');
}

// Анимации при скролле
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Наблюдаем за карточками услуг и особенностей
    const animateElements = document.querySelectorAll('.feature-card, .service-card, .service-card-large');
    animateElements.forEach(el => {
        observer.observe(el);
    });
}

// Функции для админ-панели
function initAdminFeatures() {
    // Фильтрация заявок по статусу
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterBookings);
    }
    
    // Поиск по заявкам
    const searchInput = document.getElementById('searchBookings');
    if (searchInput) {
        searchInput.addEventListener('input', searchBookings);
    }
}

function filterBookings() {
    const status = this.value;
    const rows = document.querySelectorAll('.bookings-table tbody tr');
    
    rows.forEach(row => {
        const rowStatus = row.querySelector('.status').textContent;
        if (status === 'all' || rowStatus === status) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function searchBookings() {
    const searchTerm = this.value.toLowerCase();
    const rows = document.querySelectorAll('.bookings-table tbody tr');
    
    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();
        if (rowText.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    // Стили для уведомления
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3498db'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Автоматическое скрытие через 5 секунд
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Анимация появления элементов
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    .feature-card,
    .service-card,
    .service-card-large {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .form-group.error label {
        color: #e74c3c;
    }
    
    .form-group.error::after {
        content: '⚠ Обязательное поле';
        color: #e74c3c;
        font-size: 0.8rem;
        display: block;
        margin-top: 5px;
    }
    
    .notification button {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        margin-left: 10px;
    }
`;
document.head.appendChild(style);

// API функции
class ApiService {
    static async getBookings() {
        try {
            const response = await fetch('/api/bookings');
            return await response.json();
        } catch (error) {
            console.error('Error fetching bookings:', error);
            return [];
        }
    }
    
    static async updateBookingStatus(bookingId, status) {
        try {
            const response = await fetch(`/api/bookings/${bookingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: status })
            });
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error updating booking:', error);
            throw error;
        }
    }
}

// Глобальные функции для использования в HTML
window.updateStatus = async function(bookingId, status) {
    try {
        await ApiService.updateBookingStatus(bookingId, status);
        showNotification('Статус заявки успешно обновлен!', 'success');
        
        // Обновляем интерфейс
        const statusElement = document.querySelector(`tr:has(td:first-child:contains("${bookingId}")) .status`);
        if (statusElement) {
            statusElement.textContent = status;
            statusElement.className = `status status-${status}`;
        }
        
    } catch (error) {
        showNotification('Ошибка при обновлении статуса', 'error');
    }
};

// Вспомогательные функции
function formatPhone(phone) {
    return phone.replace(/(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/, '+$1 ($2) $3-$4-$5');
}

function formatDate(dateString) {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
    };
    return new Date(dateString).toLocaleDateString('ru-RU', options);
}

// Обработка ошибок
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});

// Service Worker для оффлайн-работы (опционально)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(error) {
                console.log('ServiceWorker registration failed: ', error);
            });
    });
}
