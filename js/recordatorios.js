// Variables globales para recordatorios
let currentRecordatoriosPage = 1;
let filteredRecordatorios = [];
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let recordatorios = [];
let voiceAlertsEnabled = true;
let reminderTime = 5; // minutos por defecto
let activeReminders = new Map();

// Elementos del DOM
const recordatoriosSection = document.getElementById('recordatorios');
const addRecordatorioBtn = document.getElementById('addRecordatorioBtn');
const recordatorioModal = document.getElementById('recordatorioModal');
const recordatorioForm = document.getElementById('recordatorioForm');
const recordatorioId = document.getElementById('recordatorioId');
const recordatorioTitulo = document.getElementById('recordatorioTitulo');
const recordatorioTipo = document.getElementById('recordatorioTipo');
const recordatorioFecha = document.getElementById('recordatorioFecha');
const recordatorioHora = document.getElementById('recordatorioHora');
const recordatorioDescripcion = document.getElementById('recordatorioDescripcion');
const recordatorioRepetir = document.getElementById('recordatorioRepetir');
const recordatorioAlertaSonora = document.getElementById('recordatorioAlertaSonora');
const cancelRecordatorioBtn = document.getElementById('cancelRecordatorioBtn');
const recordatorioAlert = document.getElementById('recordatorioAlert');
const calendar = document.getElementById('calendar');
const currentMonthYear = document.getElementById('currentMonthYear');
const prevMonthBtn = document.getElementById('prevMonthBtn');
const nextMonthBtn = document.getElementById('nextMonthBtn');
const recordatoriosTableBody = document.getElementById('recordatoriosTableBody');
const searchRecordatorios = document.getElementById('searchRecordatorios');
const voiceAlertsToggle = document.getElementById('voiceAlertsToggle');
const reminderTimeSelect = document.getElementById('reminderTime');
const testVoiceBtn = document.getElementById('testVoiceBtn');
const upcomingEventsList = document.getElementById('upcomingEventsList');

// Inicialización del módulo de recordatorios
function initializeRecordatorios() {
    // Cargar recordatorios del almacenamiento
    loadRecordatorios();
    
    // Configurar event listeners
    setupRecordatoriosEventListeners();
    
    // Inicializar calendario
    initializeCalendar();
    
    // Cargar configuración
    loadConfig();
    
    // NUEVO: Solicitar permisos para notificaciones
    requestNotificationPermission();
    
    // NUEVO: Cargar voces disponibles
    loadVoices();
    
    // Iniciar monitoreo de recordatorios
    startReminderMonitoring();
    
    console.log('✅ Módulo de recordatorios inicializado correctamente');
}

// NUEVAS FUNCIONES QUE DEBES AGREGAR:
function requestNotificationPermission() {
    if ('Notification' in window) {
        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('Permiso de notificación:', permission);
            });
        } else {
            console.log('Permiso de notificación ya concedido:', Notification.permission);
        }
    } else {
        console.warn('Este navegador no soporta notificaciones');
    }
}

function loadVoices() {
    if ('speechSynthesis' in window) {
        // Esperar a que las voces estén cargadas
        speechSynthesis.onvoiceschanged = function() {
            const voices = speechSynthesis.getVoices();
            const spanishVoices = voices.filter(voice => voice.lang.includes('es'));
            console.log('Voces en español disponibles:', spanishVoices.length);
        };
    }
}
// NUEVA FUNCIÓN: Solicitar permisos para notificaciones
function requestNotificationPermission() {
    if ('Notification' in window) {
        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('Permiso de notificación:', permission);
            });
        } else {
            console.log('Permiso de notificación ya concedido:', Notification.permission);
        }
    } else {
        console.warn('Este navegador no soporta notificaciones');
    }
}

// NUEVA FUNCIÓN: Cargar voces disponibles
function loadVoices() {
    if ('speechSynthesis' in window) {
        // Esperar a que las voces estén cargadas
        speechSynthesis.onvoiceschanged = function() {
            const voices = speechSynthesis.getVoices();
            const spanishVoices = voices.filter(voice => voice.lang.includes('es'));
            console.log('Voces en español disponibles:', spanishVoices.length);
        };
    }
}

function setupRecordatoriosEventListeners() {
    // Botones del calendario
    prevMonthBtn.addEventListener('click', showPreviousMonth);
    nextMonthBtn.addEventListener('click', showNextMonth);
    
    // Botones de recordatorios
    addRecordatorioBtn.addEventListener('click', addNewRecordatorio);
    recordatorioForm.addEventListener('submit', saveRecordatorio);
    cancelRecordatorioBtn.addEventListener('click', () => {
        recordatorioModal.style.display = 'none';
    });
    
    // Búsqueda
    searchRecordatorios.addEventListener('input', () => {
        currentRecordatoriosPage = 1;
        loadRecordatoriosTable(1);
    });
    
    // Configuración
    voiceAlertsToggle.addEventListener('change', toggleVoiceAlerts);
    reminderTimeSelect.addEventListener('change', updateReminderTime);
    testVoiceBtn.addEventListener('click', testVoiceAlert);
    
    // Cerrar modal al hacer clic en la X
    const closeBtn = recordatorioModal.querySelector('.close');
    closeBtn.addEventListener('click', () => {
        recordatorioModal.style.display = 'none';
    });
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (event) => {
        if (event.target === recordatorioModal) {
            recordatorioModal.style.display = 'none';
        }
    });
}

// Funciones del Calendario
function initializeCalendar() {
    renderCalendar(currentMonth, currentYear);
    updateUpcomingEvents();
}

function renderCalendar(month, year) {
    calendar.innerHTML = '';
    
    // Encabezados de días de la semana
    const weekdays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    weekdays.forEach(day => {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-weekday';
        dayElement.textContent = day;
        calendar.appendChild(dayElement);
    });
    
    // Obtener primer día del mes y cantidad de días
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    // Días del mes anterior
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
        const dayElement = createDayElement(prevMonthLastDay - i, month - 1, year, true);
        calendar.appendChild(dayElement);
    }
    
    // Días del mes actual
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === today.getDate() && 
                        month === today.getMonth() && 
                        year === today.getFullYear();
        const dayElement = createDayElement(day, month, year, false, isToday);
        calendar.appendChild(dayElement);
    }
    
    // Días del mes siguiente
    const totalCells = 42; // 6 semanas * 7 días
    const remainingCells = totalCells - (startingDay + daysInMonth);
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = createDayElement(day, month + 1, year, true);
        calendar.appendChild(dayElement);
    }
    
    // Actualizar encabezado
    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    currentMonthYear.textContent = `${monthNames[month]} ${year}`;
}

function createDayElement(day, month, year, isOtherMonth = false, isToday = false) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    }
    
    if (isToday) {
        dayElement.classList.add('today');
    }
    
    // Verificar si hay eventos en este día
    const hasEvents = hasEventsOnDate(day, month, year);
    if (hasEvents) {
        dayElement.classList.add('has-events');
    }
    
    dayElement.innerHTML = `
        <div class="calendar-day-number">${day}</div>
        ${hasEvents ? '<div class="calendar-event-dot"></div>' : ''}
    `;
    
    // Agregar evento de clic
    dayElement.addEventListener('click', () => {
        showEventsForDate(day, month, year);
    });
    
    return dayElement;
}

function hasEventsOnDate(day, month, year) {
    const targetDate = new Date(year, month, day).toDateString();
    return recordatorios.some(recordatorio => {
        const recordatorioDate = new Date(recordatorio.fecha).toDateString();
        return recordatorioDate === targetDate && recordatorio.estado !== 'completado';
    });
}

function showEventsForDate(day, month, year) {
    const date = new Date(year, month, day);
    const events = recordatorios.filter(recordatorio => {
        const recordatorioDate = new Date(recordatorio.fecha).toDateString();
        return recordatorioDate === date.toDateString() && recordatorio.estado !== 'completado';
    });
    
    if (events.length > 0) {
        let message = `Eventos para ${date.toLocaleDateString()}:\n\n`;
        events.forEach(event => {
            message += `• ${event.titulo} (${event.tipo}) - ${event.hora}\n`;
        });
        
        showToast(message, 'info');
    } else {
        showToast(`No hay eventos programados para ${date.toLocaleDateString()}`, 'info');
    }
}

function showPreviousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
}

function showNextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
}

// Funciones de Recordatorios
function loadRecordatorios() {
    const encryptedRecordatorios = localStorage.getItem('inventory_recordatorios');
    if (encryptedRecordatorios) {
        try {
            const decryptedRecordatorios = decryptData(encryptedRecordatorios);
            recordatorios = JSON.parse(decryptedRecordatorios);
        } catch (e) {
            console.error('Error parsing recordatorios:', e);
            recordatorios = [];
        }
    } else {
        // Crear algunos recordatorios de ejemplo
        recordatorios = [
            {
                id: 1,
                titulo: 'Reunión de planificación',
                tipo: 'reunion',
                fecha: new Date().toISOString().split('T')[0],
                hora: '09:00',
                descripcion: 'Reunión semanal de planificación de cursos',
                repetir: 'no_repetir',
                alertaSonora: true,
                estado: 'activo',
                fechaCreacion: new Date().toISOString()
            },
            {
                id: 2,
                titulo: 'Nuevo curso de programación',
                tipo: 'nuevo_curso',
                fecha: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Mañana
                hora: '14:00',
                descripcion: 'Inicio del nuevo curso de programación avanzada',
                repetir: 'no_repetir',
                alertaSonora: true,
                estado: 'activo',
                fechaCreacion: new Date().toISOString()
            }
        ];
        saveRecordatorios();
    }
}

function saveRecordatorios() {
    localStorage.setItem('inventory_recordatorios', encryptData(JSON.stringify(recordatorios)));
}

function addNewRecordatorio() {
    document.getElementById('recordatorioModalTitle').textContent = 'Agregar Nuevo Recordatorio';
    recordatorioForm.reset();
    recordatorioId.value = '';
    
    // Establecer fecha y hora por defecto (ahora + 1 hora)
    const now = new Date();
    now.setHours(now.getHours() + 1);
    recordatorioFecha.value = now.toISOString().split('T')[0];
    recordatorioHora.value = now.toTimeString().slice(0, 5);
    
    recordatorioModal.style.display = 'block';
    recordatorioAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
}

function editRecordatorio(id) {
    const recordatorio = recordatorios.find(r => r.id === parseInt(id));
    
    if (recordatorio) {
        document.getElementById('recordatorioModalTitle').textContent = 'Editar Recordatorio';
        recordatorioId.value = recordatorio.id;
        recordatorioTitulo.value = recordatorio.titulo;
        recordatorioTipo.value = recordatorio.tipo;
        recordatorioFecha.value = recordatorio.fecha;
        recordatorioHora.value = recordatorio.hora;
        recordatorioDescripcion.value = recordatorio.descripcion || '';
        recordatorioRepetir.value = recordatorio.repetir;
        recordatorioAlertaSonora.checked = recordatorio.alertaSonora;
        
        recordatorioModal.style.display = 'block';
        recordatorioAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function saveRecordatorio(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateRecordatorioForm()) {
        return;
    }
    
    const id = recordatorioId.value ? parseInt(recordatorioId.value) : null;
    const titulo = recordatorioTitulo.value.trim();
    const tipo = recordatorioTipo.value;
    const fecha = recordatorioFecha.value;
    const hora = recordatorioHora.value;
    const descripcion = recordatorioDescripcion.value.trim();
    const repetir = recordatorioRepetir.value;
    const alertaSonora = recordatorioAlertaSonora.checked;
    
    // Validar que la fecha/hora no sea en el pasado
    const recordatorioDateTime = new Date(`${fecha}T${hora}`);
    if (recordatorioDateTime < new Date()) {
        showFormError('recordatorioFechaError', 'La fecha y hora deben ser futuras');
        return;
    }
    
    if (id) {
        // Editar recordatorio existente
        const recordatorioIndex = recordatorios.findIndex(r => r.id === id);
        if (recordatorioIndex !== -1) {
            recordatorios[recordatorioIndex] = {
                ...recordatorios[recordatorioIndex],
                titulo,
                tipo,
                fecha,
                hora,
                descripcion,
                repetir,
                alertaSonora
            };
            
            saveRecordatorios();
            showAlert(recordatorioAlert, 'Recordatorio actualizado correctamente', 'success');
            
            // Recargar después de un breve retraso
            setTimeout(() => {
                recordatorioModal.style.display = 'none';
                loadRecordatoriosTable(1);
                renderCalendar(currentMonth, currentYear);
                updateUpcomingEvents();
            }, 1500);
        }
    } else {
        // Agregar nuevo recordatorio
        const newRecordatorio = {
            id: Date.now(),
            titulo,
            tipo,
            fecha,
            hora,
            descripcion,
            repetir,
            alertaSonora,
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        };
        
        recordatorios.push(newRecordatorio);
        saveRecordatorios();
        showAlert(recordatorioAlert, 'Recordatorio agregado correctamente', 'success');
        
        // Recargar después de un breve retraso
        setTimeout(() => {
            recordatorioModal.style.display = 'none';
            loadRecordatoriosTable(1);
            renderCalendar(currentMonth, currentYear);
            updateUpcomingEvents();
        }, 1500);
    }
}

function validateRecordatorioForm() {
    let isValid = true;
    
    // Validar título
    const titulo = recordatorioTitulo.value.trim();
    if (!titulo) {
        showFormError('recordatorioTituloError', 'El título es obligatorio');
        isValid = false;
    } else {
        hideFormError('recordatorioTituloError');
    }
    
    // Validar fecha
    const fecha = recordatorioFecha.value;
    if (!fecha) {
        showFormError('recordatorioFechaError', 'La fecha es obligatoria');
        isValid = false;
    } else {
        hideFormError('recordatorioFechaError');
    }
    
    // Validar hora
    const hora = recordatorioHora.value;
    if (!hora) {
        showFormError('recordatorioHoraError', 'La hora es obligatoria');
        isValid = false;
    } else {
        hideFormError('recordatorioHoraError');
    }
    
    return isValid;
}

function toggleRecordatorioStatus(id) {
    const recordatorioIndex = recordatorios.findIndex(r => r.id === parseInt(id));
    
    if (recordatorioIndex !== -1) {
        recordatorios[recordatorioIndex].estado = 
            recordatorios[recordatorioIndex].estado === 'activo' ? 'completado' : 'activo';
        
        saveRecordatorios();
        showToast(`Recordatorio ${recordatorios[recordatorioIndex].estado === 'activo' ? 'activado' : 'completado'}`, 'success');
        loadRecordatoriosTable();
        renderCalendar(currentMonth, currentYear);
        updateUpcomingEvents();
    }
}

function deleteRecordatorio(id) {
    const recordatorio = recordatorios.find(r => r.id === parseInt(id));
    
    if (!recordatorio) return;
    
    confirmationTitle.textContent = 'Eliminar Recordatorio';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar el recordatorio "${recordatorio.titulo}"?`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        recordatorios = recordatorios.filter(r => r.id !== parseInt(id));
        saveRecordatorios();
        confirmationModal.style.display = 'none';
        showToast('Recordatorio eliminado correctamente', 'success');
        loadRecordatoriosTable();
        renderCalendar(currentMonth, currentYear);
        updateUpcomingEvents();
    };
}

function loadRecordatoriosTable(page = 1) {
    currentRecordatoriosPage = page;
    const searchText = searchRecordatorios.value.toLowerCase();
    
    // Filtrar recordatorios si hay texto de búsqueda
    filteredRecordatorios = filterData(recordatorios, searchText, 'recordatorios');
    
    // Paginar resultados
    const pagination = paginateArray(filteredRecordatorios, page, ITEMS_PER_PAGE);
    const paginatedRecordatorios = pagination.items;
    
    recordatoriosTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#recordatorios')) {
            el.remove();
        }
    });
    
    if (paginatedRecordatorios.length === 0) {
        recordatoriosTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay recordatorios registrados</td></tr>';
        return;
    }
    
    paginatedRecordatorios.forEach(recordatorio => {
        const tr = document.createElement('tr');
        
        const fechaHora = `${recordatorio.fecha} ${recordatorio.hora}`;
        const tipoTexto = getTipoTexto(recordatorio.tipo);
        const estadoClass = `status-${recordatorio.estado}`;
        
        tr.innerHTML = `
            <td>${recordatorio.titulo}</td>
            <td>${tipoTexto}</td>
            <td>${fechaHora}</td>
            <td>${reminderTime} minutos antes</td>
            <td><span class="${estadoClass}">${recordatorio.estado}</span></td>
            <td>
                <button class="btn btn-sm btn-primary edit-recordatorio" data-id="${recordatorio.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm ${recordatorio.estado === 'activo' ? 'btn-warning' : 'btn-success'} toggle-recordatorio" data-id="${recordatorio.id}">
                    <i class="fas ${recordatorio.estado === 'activo' ? 'fa-check' : 'fa-redo'}"></i> ${recordatorio.estado === 'activo' ? 'Completar' : 'Reactivar'}
                </button>
                <button class="btn btn-sm btn-danger delete-recordatorio" data-id="${recordatorio.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        recordatoriosTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'recordatorios');
        recordatoriosTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-recordatorio').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const recordatorioId = e.currentTarget.getAttribute('data-id');
            editRecordatorio(recordatorioId);
        });
    });
    
    document.querySelectorAll('.toggle-recordatorio').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const recordatorioId = e.currentTarget.getAttribute('data-id');
            toggleRecordatorioStatus(recordatorioId);
        });
    });
    
    document.querySelectorAll('.delete-recordatorio').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const recordatorioId = e.currentTarget.getAttribute('data-id');
            deleteRecordatorio(recordatorioId);
        });
    });
}

function getTipoTexto(tipo) {
    const tipos = {
        'reunion': 'Reunión',
        'evento': 'Evento',
        'alerta': 'Alerta',
        'nuevo_instructor': 'Nuevo Instructor',
        'nuevo_curso': 'Nuevo Curso',
        'curso_finalizado': 'Curso Finalizado'
    };
    return tipos[tipo] || tipo;
}

// Funciones de Configuración
function loadConfig() {
    const savedVoiceAlerts = localStorage.getItem('inventory_voiceAlerts');
    if (savedVoiceAlerts !== null) {
        voiceAlertsEnabled = savedVoiceAlerts === 'true';
        voiceAlertsToggle.checked = voiceAlertsEnabled;
    }
    
    const savedReminderTime = localStorage.getItem('inventory_reminderTime');
    if (savedReminderTime !== null) {
        reminderTime = parseInt(savedReminderTime);
        reminderTimeSelect.value = reminderTime;
    }
    
    // Cargar tipos de notificación
    const savedNotificationTypes = localStorage.getItem('inventory_notificationTypes');
    if (savedNotificationTypes) {
        const types = JSON.parse(savedNotificationTypes);
        document.querySelectorAll('input[name="notificationTypes"]').forEach(checkbox => {
            checkbox.checked = types.includes(checkbox.value);
        });
    }
}

function toggleVoiceAlerts() {
    voiceAlertsEnabled = voiceAlertsToggle.checked;
    localStorage.setItem('inventory_voiceAlerts', voiceAlertsEnabled.toString());
    showToast(`Alertas de voz ${voiceAlertsEnabled ? 'activadas' : 'desactivadas'}`, 'success');
}

function updateReminderTime() {
    reminderTime = parseInt(reminderTimeSelect.value);
    localStorage.setItem('inventory_reminderTime', reminderTime.toString());
    showToast(`Tiempo de recordatorio actualizado a ${reminderTime} minutos`, 'success');
}

// FUNCIÓN MEJORADA: Prueba de voz
function testVoiceAlert() {
    if (!('speechSynthesis' in window)) {
        showToast('El navegador no soporta síntesis de voz', 'error');
        return;
    }
    
    // Obtener voces disponibles
    const voices = speechSynthesis.getVoices();
    console.log('Voces disponibles:', voices);
    
    const spanishVoices = voices.filter(voice => voice.lang.includes('es'));
    console.log('Voces en español:', spanishVoices);
    
    if (spanishVoices.length === 0) {
        showToast('No se encontraron voces en español disponibles', 'warning');
    }
    
    const utterance = new SpeechSynthesisUtterance('Esta es una prueba del sistema de alertas de voz. El sistema funciona correctamente.');
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Usar voz en español si está disponible
    if (spanishVoices.length > 0) {
        utterance.voice = spanishVoices[0];
    }
    
    utterance.onend = () => {
        showToast('Prueba de voz completada', 'success');
    };
    
    utterance.onerror = (event) => {
        console.error('Error en prueba de voz:', event);
        showToast('Error en la prueba de voz', 'error');
    };
    
    speechSynthesis.speak(utterance);
    showToast('Reproduciendo prueba de voz...', 'info');
}

// FUNCIONES MEJORADAS: Monitoreo de Recordatorios
function startReminderMonitoring() {
    // Verificar recordatorios cada 30 segundos para mayor precisión
    setInterval(checkReminders, 30000);
    
    // Verificar inmediatamente al cargar
    checkReminders();
    
    console.log('✅ Monitoreo de recordatorios iniciado - Verificando cada 30 segundos');
}

function checkReminders() {
    const now = new Date();
    console.log('🔍 Verificando recordatorios...', now.toLocaleString());
    
    let remindersFound = false;
    
    recordatorios.forEach(recordatorio => {
        if (recordatorio.estado !== 'activo') return;
        
        const recordatorioDateTime = new Date(`${recordatorio.fecha}T${recordatorio.hora}`);
        const reminderTimeMs = reminderTime * 60000;
        const reminderDateTime = new Date(recordatorioDateTime.getTime() - reminderTimeMs);
        
        console.log(`📅 Recordatorio: ${recordatorio.titulo}`);
        console.log(`   - Hora evento: ${recordatorioDateTime.toLocaleString()}`);
        console.log(`   - Hora recordatorio: ${reminderDateTime.toLocaleString()}`);
        console.log(`   - Ahora: ${now.toLocaleString()}`);
        console.log(`   - Ya activado: ${activeReminders.has(recordatorio.id)}`);
        
        // Verificar si es momento del recordatorio (con margen de 30 segundos)
        const timeDiff = now - reminderDateTime;
        const isTimeForReminder = timeDiff >= 0 && timeDiff < 60000; // Margen de 1 minuto
        
        if (isTimeForReminder && !activeReminders.has(recordatorio.id)) {
            console.log('🎯 ¡Activando recordatorio!');
            triggerReminder(recordatorio);
            activeReminders.set(recordatorio.id, true);
            remindersFound = true;
        }
        
        // Limpiar recordatorios pasados (después de 1 hora del evento)
        const oneHourAfterEvent = new Date(recordatorioDateTime.getTime() + 3600000);
        if (now >= oneHourAfterEvent) {
            activeReminders.delete(recordatorio.id);
        }
    });
    
    if (!remindersFound) {
        console.log('ℹ️ No hay recordatorios pendientes en este momento');
    }
}

// FUNCIÓN MEJORADA: Disparar recordatorio
function triggerReminder(recordatorio) {
    console.log('🔔 Ejecutando triggerReminder para:', recordatorio.titulo);
    
    // Mostrar notificación visual más prominente
    const message = `🔔 RECORDATORIO: ${recordatorio.titulo}\n⏰ Hora: ${recordatorio.hora}\n📝 Tipo: ${getTipoTexto(recordatorio.tipo)}`;
    
    // Usar alerta del sistema si está disponible
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Recordatorio del Sistema', {
            body: message,
            icon: '/favicon.ico',
            requireInteraction: true
        });
    }
    
    showToast(message, 'warning', 10000); // Mostrar por 10 segundos
    
    // Reproducir alerta de voz mejorada
    if (voiceAlertsEnabled && recordatorio.alertaSonora) {
        playVoiceAlert(recordatorio);
    }
    
    updateUpcomingEvents();
}

// NUEVA FUNCIÓN: Reproducir alerta de voz
function playVoiceAlert(recordatorio) {
    if (!('speechSynthesis' in window)) {
        console.warn('Speech Synthesis no disponible');
        return;
    }
    
    // Cancelar cualquier speech anterior
    speechSynthesis.cancel();
    
    const voiceMessage = `Recordatorio: ${recordatorio.titulo}. ${reminderTime > 0 ? `Faltan ${reminderTime} minutos` : 'Es ahora'}.`;
    const utterance = new SpeechSynthesisUtterance(voiceMessage);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Configurar eventos para debugging
    utterance.onstart = () => console.log('🎙️ Voz iniciada');
    utterance.onend = () => console.log('✅ Voz finalizada');
    utterance.onerror = (event) => console.error('❌ Error en voz:', event);
    
    // Esperar un poco antes de reproducir
    setTimeout(() => {
        speechSynthesis.speak(utterance);
    }, 500);
}

function updateUpcomingEvents() {
    const now = new Date();
    const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    const upcomingEvents = recordatorios
        .filter(recordatorio => {
            if (recordatorio.estado !== 'activo') return false;
            
            const eventDateTime = new Date(`${recordatorio.fecha}T${recordatorio.hora}`);
            return eventDateTime >= now && eventDateTime <= next24Hours;
        })
        .sort((a, b) => {
            const dateA = new Date(`${a.fecha}T${a.hora}`);
            const dateB = new Date(`${b.fecha}T${b.hora}`);
            return dateA - dateB;
        })
        .slice(0, 5); // Mostrar solo los próximos 5 eventos
    
    upcomingEventsList.innerHTML = '';
    
    if (upcomingEvents.length === 0) {
        upcomingEventsList.innerHTML = '<div class="event-item"><div class="event-title">No hay eventos próximos</div></div>';
        return;
    }
    
    upcomingEvents.forEach(event => {
        const eventElement = document.createElement('div');
        eventElement.className = 'event-item';
        
        const eventDateTime = new Date(`${event.fecha}T${event.hora}`);
        const timeString = eventDateTime.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        eventElement.innerHTML = `
            <div class="event-title">${event.titulo}</div>
            <div class="event-time">${timeString} - ${getTipoTexto(event.tipo)}</div>
        `;
        
        upcomingEventsList.appendChild(eventElement);
    });
}

// NUEVA FUNCIÓN: Probar recordatorios inmediatamente (para testing)
function testReminderImmediately() {
    const testRecordatorio = {
        id: 'test-' + Date.now(),
        titulo: 'Recordatorio de Prueba',
        tipo: 'evento',
        fecha: new Date().toISOString().split('T')[0],
        hora: new Date(Date.now() + 10000).toTimeString().slice(0, 5), // 10 segundos en el futuro
        descripcion: 'Esto es una prueba del sistema de recordatorios',
        repetir: 'no_repetir',
        alertaSonora: true,
        estado: 'activo'
    };
    
    console.log('🧪 Probando recordatorio en 10 segundos...');
    setTimeout(() => {
        triggerReminder(testRecordatorio);
    }, 10000);
    
    showToast('Recordatorio de prueba programado para 10 segundos', 'info');
}

// Función para filtrar recordatorios
function filterData(data, searchText, sectionId) {
    if (!searchText) return data;
    
    switch(sectionId) {
        case 'recordatorios':
            return data.filter(item => 
                item.titulo.toLowerCase().includes(searchText) ||
                item.tipo.toLowerCase().includes(searchText) ||
                item.descripcion.toLowerCase().includes(searchText) ||
                `${item.fecha} ${item.hora}`.includes(searchText)
            );
        default:
            return data.filter(item => 
                JSON.stringify(item).toLowerCase().includes(searchText)
            );
    }
}

// Inicializar cuando se carga la sección
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si estamos en la sección de recordatorios
    if (document.getElementById('recordatorios')) {
        initializeRecordatorios();
        
        // Agregar función de prueba a la consola
        window.testReminder = testReminderImmediately;
        console.log('💡 Para probar recordatorios, ejecuta: testReminder() en la consola');
    }
});