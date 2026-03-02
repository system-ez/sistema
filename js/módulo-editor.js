// Módulo 2: Editor de Certificados
let plantillaActual = null;
let campoSeleccionado = null;
let camposEnEditor = [];
let isDragging = false;
let isResizing = false;
let dragStartX, dragStartY;
let initialX, initialY;
let currentHandle = null;

// Inicializar editor
function initializeEditor() {
    // Configurar event listeners del editor
    setupEditorEventListeners();
    
    // Inicializar canvas vacío
    limpiarEditor();
}

// Configurar event listeners del editor
function setupEditorEventListeners() {
    // Botones de campos predefinidos
    document.querySelectorAll('.add-field-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const fieldType = e.currentTarget.getAttribute('data-field');
            agregarCampoPredefinido(fieldType);
        });
    });
    
    // Botón campo personalizado
    const addCustomFieldBtn = document.getElementById('addCustomFieldBtn');
    if (addCustomFieldBtn) {
        addCustomFieldBtn.addEventListener('click', agregarCampoPersonalizado);
    }
    
    // Controles de estilo
    const styleControls = ['fontFamily', 'fontSize', 'fontColor', 'textAlign'];
    styleControls.forEach(control => {
        const element = document.getElementById(control);
        if (element) {
            element.addEventListener('change', aplicarEstiloACampo);
        }
    });
    
    // Botones de formato
    const boldBtn = document.getElementById('boldBtn');
    const italicBtn = document.getElementById('italicBtn');
    const underlineBtn = document.getElementById('underlineBtn');
    
    if (boldBtn) boldBtn.addEventListener('click', () => toggleFormato('bold'));
    if (italicBtn) italicBtn.addEventListener('click', () => toggleFormato('italic'));
    if (underlineBtn) underlineBtn.addEventListener('click', () => toggleFormato('underline'));
    
    // Botón cargar fondo
    const cargarFondoBtn = document.getElementById('cargarFondoBtn');
    if (cargarFondoBtn) {
        cargarFondoBtn.addEventListener('click', cargarFondo);
    }
    
    // Botón limpiar fondo
    const limpiarFondoBtn = document.getElementById('limpiarFondoBtn');
    if (limpiarFondoBtn) {
        limpiarFondoBtn.addEventListener('click', limpiarFondo);
    }
    
    // Botón guardar plantilla
    const guardarPlantillaBtn = document.getElementById('guardarPlantillaBtn');
    if (guardarPlantillaBtn) {
        guardarPlantillaBtn.addEventListener('click', guardarPlantilla);
    }
    
    // Event listener para teclado (eliminar campos)
    document.addEventListener('keydown', handleKeyDown);
    
    // Event listeners globales para arrastre
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

// Manejar eventos de teclado
function handleKeyDown(e) {
    // Eliminar campo con tecla "1" o "Delete"
    if ((e.key === '1' || e.key === 'Delete') && campoSeleccionado) {
        e.preventDefault();
        eliminarCampoSeleccionado();
    }
}

// Eliminar campo seleccionado
function eliminarCampoSeleccionado() {
    if (!campoSeleccionado) return;
    
    const index = parseInt(campoSeleccionado.getAttribute('data-index'));
    
    // Eliminar del array
    camposEnEditor.splice(index, 1);
    
    // Eliminar del DOM
    campoSeleccionado.remove();
    
    // Actualizar índices de los campos restantes
    actualizarIndicesCampos();
    
    // Limpiar selección
    campoSeleccionado = null;
    
    showToast('Campo eliminado correctamente', 'success');
}

// Actualizar índices de los campos después de eliminar
function actualizarIndicesCampos() {
    const camposElements = document.querySelectorAll('.certificate-field');
    camposElements.forEach((element, newIndex) => {
        element.setAttribute('data-index', newIndex);
    });
}

// Limpiar editor
function limpiarEditor() {
    const canvas = document.getElementById('certificateCanvas');
    if (canvas) {
        canvas.innerHTML = '';
        camposEnEditor = [];
        plantillaActual = null;
        campoSeleccionado = null;
        canvas.style.backgroundImage = 'none';
        canvas.style.backgroundColor = 'white';
    }
}

// Cargar plantilla en el editor
function cargarPlantillaEnEditor(plantilla) {
    plantillaActual = plantilla;
    camposEnEditor = JSON.parse(JSON.stringify(plantilla.campos)); // Deep copy
    
    const canvas = document.getElementById('certificateCanvas');
    if (canvas) {
        canvas.innerHTML = '';
        
        // Cargar fondo si existe - CORREGIDO
        if (plantilla.fondo && plantilla.fondo !== 'null') {
            canvas.style.backgroundImage = `url("${plantilla.fondo}")`;
            canvas.style.backgroundSize = 'cover';
            canvas.style.backgroundPosition = 'center';
            canvas.style.backgroundRepeat = 'no-repeat';
        } else {
            canvas.style.backgroundImage = 'none';
            canvas.style.backgroundColor = 'white';
        }
        
        // Renderizar campos
        camposEnEditor.forEach((campo, index) => {
            crearElementoCampo(campo, index);
        });
    }
}

// Crear elemento de campo en el canvas
function crearElementoCampo(campo, index) {
    const canvas = document.getElementById('certificateCanvas');
    if (!canvas) return;
    
    const fieldElement = document.createElement('div');
    fieldElement.className = 'certificate-field';
    fieldElement.setAttribute('data-index', index);
    
    // Establecer posición y tamaño
    fieldElement.style.left = `${campo.x}px`;
    fieldElement.style.top = `${campo.y}px`;
    fieldElement.style.width = `${campo.width}px`;
    fieldElement.style.height = `${campo.height}px`;
    
    // Aplicar estilos
    aplicarEstilosACampo(fieldElement, campo);
    
    // Agregar contenido según el tipo
    let contenido = '';
    switch(campo.tipo) {
        case 'nombre':
            contenido = '[Nombre del Estudiante]';
            break;
        case 'curso':
            contenido = '[Nombre del Curso]';
            break;
        case 'fecha':
            contenido = '[Fecha]';
            break;
        case 'instructor':
            contenido = '[Nombre del Instructor]';
            break;
        case 'horas':
            contenido = '[Horas del Curso]';
            break;
        default:
            contenido = campo.tipo; // Para campos personalizados
    }
    
    fieldElement.textContent = contenido;
    
    // Agregar handles de redimensionamiento
    const handles = ['nw', 'ne', 'sw', 'se'];
    handles.forEach(handle => {
        const handleElement = document.createElement('div');
        handleElement.className = `field-handle handle-${handle}`;
        handleElement.setAttribute('data-handle', handle);
        fieldElement.appendChild(handleElement);
    });
    
    // Event listeners para interacción
    fieldElement.addEventListener('mousedown', iniciarArrastre);
    fieldElement.addEventListener('click', seleccionarCampo);
    
    // Prevenir arrastre en los handles
    fieldElement.querySelectorAll('.field-handle').forEach(handle => {
        handle.addEventListener('mousedown', iniciarRedimensionamiento);
    });
    
    canvas.appendChild(fieldElement);
}

// Aplicar estilos a un campo
function aplicarEstilosACampo(element, campo) {
    element.style.fontFamily = campo.fontFamily;
    element.style.fontSize = `${campo.fontSize}px`;
    element.style.color = campo.color;
    element.style.textAlign = campo.align;
    element.style.fontWeight = campo.bold ? 'bold' : 'normal';
    element.style.fontStyle = campo.italic ? 'italic' : 'normal';
    element.style.textDecoration = campo.underline ? 'underline' : 'none';
    element.style.cursor = 'move';
    element.style.userSelect = 'none';
}

// Agregar campo predefinido
function agregarCampoPredefinido(tipo) {
    const nuevoCampo = {
        tipo: tipo,
        x: 100,
        y: 100 + (camposEnEditor.length * 40),
        width: 200,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 16,
        color: '#000000',
        align: 'left',
        bold: false,
        italic: false,
        underline: false
    };
    
    camposEnEditor.push(nuevoCampo);
    crearElementoCampo(nuevoCampo, camposEnEditor.length - 1);
}

// Agregar campo personalizado
function agregarCampoPersonalizado() {
    const nombreCampo = document.getElementById('customFieldName').value.trim();
    if (!nombreCampo) {
        showToast('Ingrese un nombre para el campo personalizado', 'error');
        return;
    }
    
    const nuevoCampo = {
        tipo: nombreCampo,
        x: 100,
        y: 100 + (camposEnEditor.length * 40),
        width: 200,
        height: 30,
        fontFamily: 'Arial',
        fontSize: 16,
        color: '#000000',
        align: 'left',
        bold: false,
        italic: false,
        underline: false
    };
    
    camposEnEditor.push(nuevoCampo);
    crearElementoCampo(nuevoCampo, camposEnEditor.length - 1);
    
    // Limpiar campo de entrada
    document.getElementById('customFieldName').value = '';
}

// Seleccionar campo
function seleccionarCampo(e) {
    e.stopPropagation();
    
    // Deseleccionar campo anterior
    if (campoSeleccionado) {
        campoSeleccionado.classList.remove('selected');
    }
    
    // Seleccionar nuevo campo
    campoSeleccionado = e.currentTarget;
    campoSeleccionado.classList.add('selected');
    
    // Actualizar controles de estilo con los valores del campo seleccionado
    actualizarControlesEstilo();
}

// Actualizar controles de estilo según el campo seleccionado
function actualizarControlesEstilo() {
    if (!campoSeleccionado) return;
    
    const index = parseInt(campoSeleccionado.getAttribute('data-index'));
    const campo = camposEnEditor[index];
    
    if (!campo) return;
    
    // Actualizar controles
    document.getElementById('fontFamily').value = campo.fontFamily;
    document.getElementById('fontSize').value = campo.fontSize;
    document.getElementById('fontColor').value = campo.color;
    document.getElementById('textAlign').value = campo.align;
    
    // Actualizar estado de botones de formato
    const boldBtn = document.getElementById('boldBtn');
    const italicBtn = document.getElementById('italicBtn');
    const underlineBtn = document.getElementById('underlineBtn');
    
    if (boldBtn) boldBtn.classList.toggle('active', campo.bold);
    if (italicBtn) italicBtn.classList.toggle('active', campo.italic);
    if (underlineBtn) underlineBtn.classList.toggle('active', campo.underline);
}

// Aplicar estilo al campo seleccionado
function aplicarEstiloACampo() {
    if (!campoSeleccionado) return;
    
    const index = parseInt(campoSeleccionado.getAttribute('data-index'));
    const campo = camposEnEditor[index];
    
    if (!campo) return;
    
    // Actualizar propiedades del campo
    campo.fontFamily = document.getElementById('fontFamily').value;
    campo.fontSize = parseInt(document.getElementById('fontSize').value);
    campo.color = document.getElementById('fontColor').value;
    campo.align = document.getElementById('textAlign').value;
    
    // Aplicar estilos al elemento
    aplicarEstilosACampo(campoSeleccionado, campo);
}

// Alternar formato (negrita, cursiva, subrayado)
function toggleFormato(formato) {
    if (!campoSeleccionado) return;
    
    const index = parseInt(campoSeleccionado.getAttribute('data-index'));
    const campo = camposEnEditor[index];
    
    if (!campo) return;
    
    // Alternar el formato
    campo[formato] = !campo[formato];
    
    // Aplicar estilos al elemento
    aplicarEstilosACampo(campoSeleccionado, campo);
    
    // Actualizar estado del botón
    const btn = document.getElementById(`${formato}Btn`);
    if (btn) {
        btn.classList.toggle('active', campo[formato]);
    }
}

// Cargar imagen de fondo
function cargarFondo() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validar tipo y tamaño de archivo
            if (!file.type.startsWith('image/')) {
                showToast('Por favor, seleccione un archivo de imagen válido', 'error');
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) { // 5MB máximo
                showToast('La imagen no debe exceder los 5MB', 'error');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                const fondoData = event.target.result;
                const canvas = document.getElementById('certificateCanvas');
                if (canvas) {
                    canvas.style.backgroundImage = `url(${fondoData})`;
                    canvas.style.backgroundSize = 'cover';
                    canvas.style.backgroundPosition = 'center';
                    canvas.style.backgroundRepeat = 'no-repeat';
                    
                    // Guardar en plantilla actual si existe - ACTUALIZADO
                    if (plantillaActual) {
                        plantillaActual.fondo = fondoData;
                        
                        // Actualizar también en localStorage inmediatamente
                        const plantillas = getPlantillas();
                        const plantillaIndex = plantillas.findIndex(p => p.id === plantillaActual.id);
                        if (plantillaIndex !== -1) {
                            plantillas[plantillaIndex].fondo = fondoData;
                            savePlantillas(plantillas);
                        }
                    }
                }
                showToast('Fondo cargado correctamente', 'success');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

// Limpiar fondo
function limpiarFondo() {
    const canvas = document.getElementById('certificateCanvas');
    if (canvas) {
        canvas.style.backgroundImage = 'none';
        canvas.style.backgroundColor = 'white';
        
        // Actualizar en plantilla actual
        if (plantillaActual) {
            plantillaActual.fondo = null;
            
            const plantillas = getPlantillas();
            const plantillaIndex = plantillas.findIndex(p => p.id === plantillaActual.id);
            if (plantillaIndex !== -1) {
                plantillas[plantillaIndex].fondo = null;
                savePlantillas(plantillas);
            }
        }
    }
    showToast('Fondo eliminado', 'success');
}

// Guardar plantilla
function guardarPlantilla() {
    if (camposEnEditor.length === 0) {
        showToast('Agregue al menos un campo a la plantilla', 'error');
        return;
    }
    
    // Actualizar posiciones y tamaños de los campos antes de guardar
    actualizarPosicionesCampos();
    
    const nombre = prompt('Ingrese un nombre para la plantilla:');
    if (!nombre) return;
    
    const plantillas = getPlantillas();
    const canvas = document.getElementById('certificateCanvas');
    
    // Obtener el fondo actual del canvas
    const fondoActual = canvas.style.backgroundImage;
    let fondoData = null;
    
    // Extraer la URL de data si existe
    if (fondoActual && fondoActual !== 'none') {
        // La backgroundImage viene como "url('data:image...')" o "url(data:image...)"
        const matches = fondoActual.match(/url\(["']?(.*?)["']?\)/);
        if (matches && matches[1]) {
            fondoData = matches[1];
        }
    }
    
    // Crear nueva plantilla o actualizar existente
    if (plantillaActual) {
        // Actualizar plantilla existente
        plantillaActual.nombre = nombre;
        plantillaActual.campos = camposEnEditor;
        plantillaActual.fondo = fondoData; // Guardar el fondo
        plantillaActual.fechaCreacion = new Date().toISOString();
    } else {
        // Crear nueva plantilla
        const nuevaPlantilla = {
            id: Date.now(),
            nombre: nombre,
            fechaCreacion: new Date().toISOString(),
            campos: camposEnEditor,
            fondo: fondoData // Guardar el fondo
        };
        plantillas.push(nuevaPlantilla);
        plantillaActual = nuevaPlantilla;
    }
    
    savePlantillas(plantillas);
    showToast('Plantilla guardada correctamente', 'success');
}

// Actualizar posiciones de los campos desde los elementos del DOM
function actualizarPosicionesCampos() {
    const camposElements = document.querySelectorAll('.certificate-field');
    camposElements.forEach(element => {
        const index = parseInt(element.getAttribute('data-index'));
        if (camposEnEditor[index]) {
            camposEnEditor[index].x = parseInt(element.style.left);
            camposEnEditor[index].y = parseInt(element.style.top);
            camposEnEditor[index].width = parseInt(element.style.width);
            camposEnEditor[index].height = parseInt(element.style.height);
        }
    });
}

// FUNCIONES DE ARRASTRE Y REDIMENSIONAMIENTO

function iniciarArrastre(e) {
    if (e.target.classList.contains('field-handle')) return;
    
    e.preventDefault();
    isDragging = true;
    campoSeleccionado = e.currentTarget;
    
    // Seleccionar el campo
    seleccionarCampo(e);
    
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    
    initialX = parseInt(campoSeleccionado.style.left);
    initialY = parseInt(campoSeleccionado.style.top);
    
    campoSeleccionado.style.zIndex = '1000';
    document.body.style.userSelect = 'none';
}

function iniciarRedimensionamiento(e) {
    e.preventDefault();
    e.stopPropagation();
    
    isResizing = true;
    currentHandle = e.target.getAttribute('data-handle');
    campoSeleccionado = e.target.parentElement;
    
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    
    initialX = parseInt(campoSeleccionado.style.left);
    initialY = parseInt(campoSeleccionado.style.top);
    initialWidth = parseInt(campoSeleccionado.style.width);
    initialHeight = parseInt(campoSeleccionado.style.height);
    
    document.body.style.userSelect = 'none';
}

function handleMouseMove(e) {
    if (!isDragging && !isResizing) return;
    
    e.preventDefault();
    
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    
    if (isDragging && campoSeleccionado) {
        // Arrastrar
        const newX = initialX + deltaX;
        const newY = initialY + deltaY;
        
        // Limitar al área del canvas
        const canvas = document.getElementById('certificateCanvas');
        if (canvas) {
            const maxX = canvas.offsetWidth - campoSeleccionado.offsetWidth;
            const maxY = canvas.offsetHeight - campoSeleccionado.offsetHeight;
            
            campoSeleccionado.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
            campoSeleccionado.style.top = `${Math.max(0, Math.min(newY, maxY))}px`;
        }
    } else if (isResizing && campoSeleccionado) {
        // Redimensionar
        let newWidth = initialWidth;
        let newHeight = initialHeight;
        let newX = initialX;
        let newY = initialY;
        
        switch (currentHandle) {
            case 'se':
                newWidth = initialWidth + deltaX;
                newHeight = initialHeight + deltaY;
                break;
            case 'sw':
                newWidth = initialWidth - deltaX;
                newHeight = initialHeight + deltaY;
                newX = initialX + deltaX;
                break;
            case 'ne':
                newWidth = initialWidth + deltaX;
                newHeight = initialHeight - deltaY;
                newY = initialY + deltaY;
                break;
            case 'nw':
                newWidth = initialWidth - deltaX;
                newHeight = initialHeight - deltaY;
                newX = initialX + deltaX;
                newY = initialY + deltaY;
                break;
        }
        
        // Tamaños mínimos
        newWidth = Math.max(50, newWidth);
        newHeight = Math.max(20, newHeight);
        
        // Limitar al área del canvas
        const canvas = document.getElementById('certificateCanvas');
        if (canvas) {
            if (newX < 0) {
                newWidth += newX;
                newX = 0;
            }
            if (newY < 0) {
                newHeight += newY;
                newY = 0;
            }
            if (newX + newWidth > canvas.offsetWidth) {
                newWidth = canvas.offsetWidth - newX;
            }
            if (newY + newHeight > canvas.offsetHeight) {
                newHeight = canvas.offsetHeight - newY;
            }
        }
        
        campoSeleccionado.style.width = `${newWidth}px`;
        campoSeleccionado.style.height = `${newHeight}px`;
        campoSeleccionado.style.left = `${newX}px`;
        campoSeleccionado.style.top = `${newY}px`;
    }
}

function handleMouseUp() {
    if (isDragging || isResizing) {
        isDragging = false;
        isResizing = false;
        currentHandle = null;
        
        if (campoSeleccionado) {
            campoSeleccionado.style.zIndex = '';
        }
        
        document.body.style.userSelect = '';
        
        // Actualizar la posición en el array de campos
        if (campoSeleccionado) {
            const index = parseInt(campoSeleccionado.getAttribute('data-index'));
            if (camposEnEditor[index]) {
                camposEnEditor[index].x = parseInt(campoSeleccionado.style.left);
                camposEnEditor[index].y = parseInt(campoSeleccionado.style.top);
                camposEnEditor[index].width = parseInt(campoSeleccionado.style.width);
                camposEnEditor[index].height = parseInt(campoSeleccionado.style.height);
            }
        }
    }
}