// Funciones para Estadísticas
function loadMetrics() {
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const instructores = getInstructores();
    const pagos = getPagos();
    
    // Actualizar tarjetas de métricas
    document.getElementById('totalCursos').textContent = cursos.length;
    document.getElementById('totalEstudiantes').textContent = estudiantes.length;
    document.getElementById('totalProfesores').textContent = instructores.length;
    
    // Calcular ingresos totales (solo pagos completados)
    const ingresosTotales = pagos
        .filter(pago => pago.estado === 'pagado')
        .reduce((total, pago) => total + pago.monto, 0);
    
    document.getElementById('totalIngresos').textContent = `$${ingresosTotales.toFixed(2)}`;
}

// Función para renderizar la gráfica de distribución de estudiantes por curso
function renderDistribucionCursosChart() {
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    
    const ctx = document.getElementById('distribucionCursosChart').getContext('2d');
    
    // Contar estudiantes por curso
    const estudiantesPorCurso = cursos.map(curso => {
        return estudiantes.filter(estudiante => estudiante.cursoId === curso.id).length;
    });
    
    const colores = generarColores(cursos.length);
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: cursos.map(curso => curso.nombre),
            datasets: [{
                data: estudiantesPorCurso,
                backgroundColor: colores,
                borderColor: colores.map(color => color.replace('0.7', '1')),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estados de estudiantes
function renderEstadosEstudiantesChart() {
    const estudiantes = getEstudiantes();
    
    const ctx = document.getElementById('estadosEstudiantesChart').getContext('2d');
    
    // Contar estudiantes activos e inactivos
    const activos = estudiantes.filter(est => est.activo).length;
    const inactivos = estudiantes.length - activos;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Activos', 'Inactivos'],
            datasets: [{
                data: [activos, inactivos],
                backgroundColor: ['#4e73df', '#e74a3b'],
                borderColor: ['#4e73df', '#e74a3b'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// Función para renderizar la gráfica de ingresos mensuales
function renderIngresosMensualesChart() {
    const pagos = getPagos();
    const ctx = document.getElementById('ingresosMensualesChart').getContext('2d');
    
    // Obtener todos los años únicos de los pagos
    const years = [...new Set(pagos
        .filter(p => p.estado === 'pagado')
        .map(p => new Date(p.fechaPago).getFullYear())
    )].sort();
    
    // Obtener todos los meses posibles
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    // Preparar datos para la gráfica
    const datasets = [];
    const colors = ['#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', '#858796'];
    
    years.forEach((year, index) => { 
        const monthlyData = new Array(12).fill(0);
        
        pagos
            .filter(p => p.estado === 'pagado' && new Date(p.fechaPago).getFullYear() === year)
            .forEach(pago => {
                const month = new Date(pago.fechaPago).getMonth();
                monthlyData[month] += pago.monto;
            });
        
        datasets.push({
            label: year.toString(),
            data: monthlyData,
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1
        });
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthNames,
            datasets: datasets
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    },
                    title: {
                        display: true,
                        text: 'Monto ($)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Meses'
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const datasetLabel = context.dataset.label || '';
                            const value = context.raw || 0;
                            return `${datasetLabel}: $${value}`;
                        }
                    }
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estado de pagos
function renderEstadoPagosChart() {
    const pagos = getPagos();
    const ctx = document.getElementById('estadoPagosChart').getContext('2d');
    
    // Contar pagos por estado
    const pagados = pagos.filter(p => p.estado === 'pagado').length;
    const pendientes = pagos.filter(p => p.estado === 'pendiente').length;
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Pagados', 'Pendientes'],
            datasets: [{
                data: [pagados, pendientes],
                backgroundColor: ['#1cc88a', '#f6c23e'],
                borderColor: ['#1cc88a', '#f6c23e'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estado de profesores
function renderEstadoProfesoresChart() {
    const instructores = getInstructores();
    const ctx = document.getElementById('estadoProfesoresChart').getContext('2d');
    
    // Contar profesores por estado
    const activos = instructores.filter(i => i.estado === 'activo').length;
    const vacaciones = instructores.filter(i => i.estado === 'vacaciones').length;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Activos', 'De Vacaciones'],
            datasets: [{
                data: [activos, vacaciones],
                backgroundColor: ['#1cc88a', '#f6c23e'],
                borderColor: ['#1cc88a', '#f6c23e'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Función para renderizar la gráfica de inasistencias mensuales
function renderInasistenciasMensualesChart() {
    const inasistencias = getInasistencias();
    const ctx = document.getElementById('inasistenciasMensualesChart').getContext('2d');
    
    // Obtener todos los años únicos de las inasistencias
    const years = [...new Set(inasistencias
        .map(i => new Date(i.fecha).getFullYear())
    )].sort();
    
    // Obtener todos los meses posibles
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    // Preparar datos para la gráfica
    const datasets = [];
    const colors = ['#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', '#858796'];
    
    years.forEach((year, index) => { 
        const monthlyData = new Array(12).fill(0);
        
        inasistencias
            .filter(i => new Date(i.fecha).getFullYear() === year)
            .forEach(inasistencia => {
                const month = new Date(inasistencia.fecha).getMonth();
                monthlyData[month]++;
            });
        
        datasets.push({
            label: year.toString(),
            data: monthlyData,
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1
        });
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthNames,
            datasets: datasets
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Número de Inasistencias'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Meses'
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top'
                }
            }
        }
    });
}