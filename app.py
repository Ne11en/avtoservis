from flask import Flask, render_template, request, jsonify, redirect, url_for
import json
import os
from datetime import datetime

app = Flask(__name__)

# Пути к данным
SERVICES_FILE = '/data/services.json'
BOOKINGS_FILE = '/data/bookings.json'

def load_services():
    """Загрузка услуг из файла"""
    default_services = [
        {
            'id': 1,
            'name': 'Техническое обслуживание',
            'description': 'Полное ТО согласно регламенту производителя',
            'price': 'от 3 000 ₽',
            'duration': '2-3 часа'
        },
        {
            'id': 2,
            'name': 'Замена масла и фильтров',
            'description': 'Замена моторного масла, масляного, воздушного и салонного фильтров',
            'price': 'от 1 500 ₽',
            'duration': '1 час'
        },
        {
            'id': 3,
            'name': 'Диагностика ходовой части',
            'description': 'Комплексная диагностика подвески и тормозной системы',
            'price': 'от 1 000 ₽',
            'duration': '1 час'
        },
        {
            'id': 4,
            'name': 'Ремонт двигателя',
            'description': 'Диагностика и ремонт двигателя любой сложности',
            'price': 'от 5 000 ₽',
            'duration': '1-3 дня'
        },
        {
            'id': 5,
            'name': 'Шиномонтаж',
            'description': 'Сезонная замена и балансировка колес',
            'price': 'от 500 ₽',
            'duration': '30-60 мин'
        },
        {
            'id': 6,
            'name': 'Компьютерная диагностика',
            'description': 'Диагностика электронных систем автомобиля',
            'price': 'от 800 ₽',
            'duration': '30-60 мин'
        }
    ]
    
    if os.path.exists(SERVICES_FILE):
        with open(SERVICES_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    else:
        save_services(default_services)
        return default_services

def save_services(services):
    """Сохранение услуг в файл"""
    with open(SERVICES_FILE, 'w', encoding='utf-8') as f:
        json.dump(services, f, indent=2, ensure_ascii=False)

def load_bookings():
    """Загрузка записей из файла"""
    if os.path.exists(BOOKINGS_FILE):
        with open(BOOKINGS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

def save_bookings(bookings):
    """Сохранение записей в файл"""
    with open(BOOKINGS_FILE, 'w', encoding='utf-8') as f:
        json.dump(bookings, f, indent=2, ensure_ascii=False)

@app.route('/')
def index():
    """Главная страница"""
    services = load_services()[:3]  # Показываем только 3 услуги на главной
    return render_template('index.html', services=services)

@app.route('/services')
def services():
    """Страница всех услуг"""
    services = load_services()
    return render_template('services.html', services=services)

@app.route('/booking', methods=['GET', 'POST'])
def booking():
    """Страница записи на обслуживание"""
    services = load_services()
    
    if request.method == 'POST':
        # Обработка формы записи
        name = request.form.get('name')
        phone = request.form.get('phone')
        email = request.form.get('email')
        car_model = request.form.get('car_model')
        service_id = int(request.form.get('service_id'))
        preferred_date = request.form.get('preferred_date')
        comments = request.form.get('comments', '')
        
        # Находим выбранную услугу
        selected_service = next((s for s in services if s['id'] == service_id), None)
        
        if not selected_service:
            return render_template('booking.html', 
                                 services=services, 
                                 error="Услуга не найдена")
        
        # Создаем новую запись
        bookings = load_bookings()
        new_booking = {
            'id': len(bookings) + 1,
            'name': name,
            'phone': phone,
            'email': email,
            'car_model': car_model,
            'service_id': service_id,
            'service_name': selected_service['name'],
            'preferred_date': preferred_date,
            'comments': comments,
            'status': 'новая',
            'created_at': datetime.now().isoformat()
        }
        
        bookings.append(new_booking)
        save_bookings(bookings)
        
        return render_template('booking.html', 
                             services=services, 
                             success=True,
                             booking=new_booking)
    
    return render_template('booking.html', services=services)

@app.route('/contacts')
def contacts():
    """Страница контактов"""
    return render_template('contacts.html')

@app.route('/admin')
def admin():
    """Админ-панель для просмотра записей"""
    bookings = load_bookings()
    services = load_services()
    return render_template('admin.html', bookings=bookings, services=services)

@app.route('/api/bookings', methods=['GET'])
def api_bookings():
    """API для получения всех записей"""
    bookings = load_bookings()
    return jsonify(bookings)

@app.route('/api/bookings/<int:booking_id>', methods=['PUT'])
def update_booking_status(booking_id):
    """API для обновления статуса записи"""
    bookings = load_bookings()
    
    for booking in bookings:
        if booking['id'] == booking_id:
            booking['status'] = request.json.get('status', booking['status'])
            save_bookings(bookings)
            return jsonify(booking)
    
    return jsonify({'error': 'Booking not found'}), 404

if __name__ == '__main__':
    # Создаем необходимые директории и файлы
    os.makedirs('/data', exist_ok=True)
    load_services()  # Инициализируем услуги
    load_bookings()  # Инициализируем записи
    
    app.run(host='0.0.0.0', port=5000, debug=True)
