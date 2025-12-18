// =========================
// BLOG.JS - FUNCIONALIDAD COMPLETA
// =========================

// Array para guardar historias
var todasLasHistorias = [];
var filtroActual = 'todas';

// Variable global para almacenar la imagen actual
var imagenActual = null;

// =========================
// FUNCIÓN PARA PREVISUALIZAR IMAGEN
// =========================
function previsualizarImagen(evento) {
    var archivo = evento.target.files[0];
    
    if (!archivo) {
        console.log('❌ No se seleccionó ningún archivo');
        return;
    }
    
    // Validar que sea una imagen
    if (!archivo.type.match('image.*')) {
        alert('⚠️ Por favor selecciona solo archivos de imagen (JPG, PNG, GIF, etc.)');
        evento.target.value = '';
        return;
    }
    
    // Validar tamaño (máximo 5MB)
    var maxSize = 5 * 1024 * 1024; // 5MB en bytes
    if (archivo.size > maxSize) {
        alert('⚠️ La imagen es muy grande. El tamaño máximo es 5MB.');
        evento.target.value = '';
        return;
    }
    
    console.log('📷 Procesando imagen:', archivo.name, '(' + (archivo.size / 1024).toFixed(2) + ' KB)');
    
    // Leer el archivo
    var lector = new FileReader();
    
    lector.onload = function(e) {
        // Guardar la imagen en base64
        imagenActual = e.target.result;
        
        console.log('✅ Imagen cargada en memoria');
        console.log('📊 Tamaño en base64:', imagenActual.length, 'caracteres');
        
        // Mostrar vista previa
        var preview = document.getElementById('imagePreview');
        var previewImg = document.getElementById('previewImg');
        
        if (preview && previewImg) {
            previewImg.src = imagenActual;
            preview.style.display = 'block';
            
            // Scroll suave a la vista previa
            setTimeout(function() {
                preview.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'nearest'
                });
            }, 100);
        }
    };
    
    lector.onerror = function() {
        console.error('❌ Error al leer el archivo');
        alert('❌ Hubo un error al cargar la imagen. Por favor intenta con otra.');
    };
    
    // Leer el archivo como Data URL (base64)
    lector.readAsDataURL(archivo);
}

// =========================
// FUNCIÓN PARA ELIMINAR PREVIEW
// =========================
function eliminarPreview() {
    console.log('🗑️ Eliminando preview de imagen');
    
    // Limpiar la variable global
    imagenActual = null;
    
    // Limpiar el input de archivo
    var inputImagen = document.getElementById('imagenInput');
    if (inputImagen) {
        inputImagen.value = '';
    }
    
    // Ocultar el preview
    var preview = document.getElementById('imagePreview');
    var previewImg = document.getElementById('previewImg');
    
    if (preview) {
        preview.style.display = 'none';
    }
    
    if (previewImg) {
        previewImg.src = '';
    }
    
    console.log('✅ Preview eliminado');
}

// =========================
// FUNCIÓN PARA LIMPIAR IMAGEN ACTUAL
// (Se llama después de guardar una historia)
// =========================
function limpiarImagenActual() {
    console.log('🧹 Limpiando imagen actual después de guardar');
    eliminarPreview();
}

// =========================
// FUNCIÓN AUXILIAR PARA COMPRIMIR IMAGEN
// (Opcional - por si quieres reducir el tamaño)
// =========================
function comprimirImagen(imagenBase64, maxWidth, maxHeight, callback) {
    var img = new Image();
    
    img.onload = function() {
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        
        var width = img.width;
        var height = img.height;
        
        // Calcular nuevas dimensiones manteniendo el aspect ratio
        if (width > maxWidth || height > maxHeight) {
            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Dibujar imagen en canvas
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convertir a base64 con calidad reducida
        var imagenComprimida = canvas.toDataURL('image/jpeg', 0.8);
        
        console.log('📦 Imagen comprimida de', imagenBase64.length, 'a', imagenComprimida.length, 'caracteres');
        
        callback(imagenComprimida);
    };
    
    img.src = imagenBase64;
}

// =========================
// FUNCIÓN PARA AGREGAR HISTORIA
// =========================
function agregarHistoria(evento) {
    evento.preventDefault();
    
    var titulo = document.getElementById('titulo').value.trim();
    var categoria = document.getElementById('categoria').value;
    var contenido = document.getElementById('contenido').value.trim();

    // Validar que todos los campos estén completos
    if (!titulo || !categoria || !contenido) {
        alert('Por favor completa todos los campos');
        return;
    }

    // Verificar si hay imagen cargada
    var imagenParaGuardar = null;
    if (imagenActual !== null) {
        imagenParaGuardar = imagenActual;
        console.log('📷 Imagen detectada, guardando con la historia');
        console.log('📊 Tamaño de imagen:', imagenActual.length, 'caracteres');
    } else {
        console.log('⚠️ No hay imagen para guardar');
    }

    // Crear nueva historia
    var nuevaHistoria = {
        id: Date.now(),
        titulo: titulo,
        categoria: categoria,
        contenido: contenido,
        fecha: new Date().toLocaleDateString('es-ES'),
        imagen: imagenParaGuardar
    };

    // Agregar a la lista
    todasLasHistorias.push(nuevaHistoria);
    
    console.log('✅ Historia guardada:', {
        id: nuevaHistoria.id,
        titulo: nuevaHistoria.titulo,
        tieneImagen: nuevaHistoria.imagen !== null
    });
    
    // Limpiar formulario
    document.getElementById('historiaForm').reset();
    
    // Limpiar imagen
    limpiarImagenActual();
    
    // Mostrar historias actualizadas
    mostrarHistorias();
    
    // Scroll suave a la sección de historias
    setTimeout(function() {
        document.getElementById('historias').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }, 100);
    
    // Mensaje de confirmación
    alert('✅ Historia guardada exitosamente!');
}

// =========================
// FUNCIÓN PARA MOSTRAR HISTORIAS
// =========================
function mostrarHistorias() {
    var contenedor = document.getElementById('listaHistorias');
    
    if (!contenedor) {
        console.error('No se encontró el contenedor de historias');
        return;
    }
    
    contenedor.innerHTML = '';

    // Filtrar historias según categoría seleccionada
    var historiasFiltradas = todasLasHistorias.filter(function(historia) {
        if (filtroActual === 'todas') return true;
        return historia.categoria === filtroActual;
    });

    // Mensaje si no hay historias
    if (historiasFiltradas.length === 0) {
        contenedor.innerHTML = '<div class="empty-message">🔭 No hay historias en esta categoría. ¡Crea la primera!</div>';
        return;
    }

    // Crear elementos HTML para cada historia
    historiasFiltradas.forEach(function(historia, indice) {
        var divHistoria = document.createElement('div');
        divHistoria.className = 'item';
        divHistoria.style.animationDelay = (indice * 0.1) + 's';
        
        // Agregar imagen si existe
        var htmlImagen = '';
        if (historia.imagen && historia.imagen.length > 0) {
            htmlImagen = '<img src="' + historia.imagen + '" alt="Imagen de ' + historia.titulo + '" class="historia-imagen">';
            console.log('🖼️ Mostrando imagen para historia:', historia.titulo);
        } else {
            console.log('⚠️ No hay imagen para:', historia.titulo);
        }
        
        // Construir HTML de la historia
        divHistoria.innerHTML = 
            '<h3>' + historia.titulo + '</h3>' +
            '<span class="categoria">' + historia.categoria + '</span>' +
            htmlImagen +
            '<p>' + historia.contenido + '</p>' +
            '<small style="color: #ddd;">📅 ' + historia.fecha + '</small><br><br>' +
            '<button onclick="eliminarHistoria(' + historia.id + ')">🗑️ Eliminar</button>';
        
        contenedor.appendChild(divHistoria);
    });
}

// =========================
// FUNCIÓN PARA FILTRAR HISTORIAS
// =========================
function filtrarHistorias(categoria) {
    console.log('Filtrando por:', categoria);
    filtroActual = categoria;
    
    // Mostrar/ocultar secciones
    var contactoSection = document.getElementById('contacto-section');
    var formSection = document.getElementById('form-section');
    var historiasSection = document.getElementById('historias');
    
    if (contactoSection) contactoSection.style.display = 'none';
    if (formSection) formSection.style.display = 'block';
    if (historiasSection) historiasSection.style.display = 'block';
    
    // Actualizar vista
    mostrarHistorias();
    
    // Scroll suave a historias
    setTimeout(function() {
        if (historiasSection) {
            historiasSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }, 100);
}

// =========================
// FUNCIÓN PARA ELIMINAR HISTORIA
// =========================
function eliminarHistoria(id) {
    console.log('Eliminando historia con ID:', id);
    
    if (confirm('¿Estás seguro de que quieres eliminar esta historia?')) {
        todasLasHistorias = todasLasHistorias.filter(function(historia) {
            return historia.id !== id;
        });
        mostrarHistorias();
        alert('🗑️ Historia eliminada');
    }
}

// =========================
// FUNCIÓN PARA MOSTRAR CONTACTO
// =========================
function mostrarContacto() {
    console.log('Mostrando sección de contacto');
    
    var contactoSection = document.getElementById('contacto-section');
    var formSection = document.getElementById('form-section');
    var historiasSection = document.getElementById('historias');
    
    // Mostrar sección de contacto
    if (contactoSection) contactoSection.style.display = 'block';
    
    // Ocultar otras secciones
    if (formSection) formSection.style.display = 'none';
    if (historiasSection) historiasSection.style.display = 'none';
    
    // Scroll suave a contacto
    setTimeout(function() {
        if (contactoSection) {
            contactoSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }, 100);
}

// =========================
// FUNCIÓN PARA CERRAR CONTACTO
// =========================
function cerrarContacto() {
    console.log('Cerrando sección de contacto');
    
    var contactoSection = document.getElementById('contacto-section');
    var formSection = document.getElementById('form-section');
    var historiasSection = document.getElementById('historias');
    
    // Ocultar contacto
    if (contactoSection) contactoSection.style.display = 'none';
    
    // Mostrar secciones principales
    if (formSection) formSection.style.display = 'block';
    if (historiasSection) historiasSection.style.display = 'block';
}

// =========================
// FUNCIÓN PARA ENVIAR CONTACTO
// =========================
function enviarContacto(evento) {
    evento.preventDefault();
    
    var nombre = document.getElementById('nombreContacto').value.trim();
    var email = document.getElementById('emailContacto').value.trim();
    var mensaje = document.getElementById('mensajeContacto').value.trim();
    
    // Validar campos
    if (!nombre || !email || !mensaje) {
        alert('❌ Por favor completa todos los campos');
        return;
    }
    
    // Validar email
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('❌ Por favor ingresa un email válido');
        return;
    }
    
    // Mostrar confirmación
    alert('✅ ¡Gracias ' + nombre + '!\n\nTu mensaje ha sido enviado.\nTe responderemos pronto a: ' + email);
    
    // Limpiar formulario
    document.getElementById('contactoForm').reset();
    
    // Volver a la vista principal
    cerrarContacto();
}

// =========================
// FUNCIÓN PARA MODO OSCURO
// =========================
function toggleModoOscuro() {
    console.log('Cambiando modo oscuro');
    
    var body = document.body;
    body.classList.toggle('dark');
    
    var boton = document.getElementById('modoBtn');
    if (boton) {
        if (body.classList.contains('dark')) {
            boton.textContent = '☀️ Modo claro';
        } else {
            boton.textContent = '🌙 Modo oscuro';
        }
    }
}

// =========================
// INICIALIZACIÓN AL CARGAR LA PÁGINA
// =========================
window.onload = function() {
    console.log('🚀 Iniciando aplicación...');
    
    // Verificar que los elementos existan
    var elementos = {
        'historiaForm': document.getElementById('historiaForm'),
        'contactoForm': document.getElementById('contactoForm'),
        'listaHistorias': document.getElementById('listaHistorias'),
        'modoBtn': document.getElementById('modoBtn')
    };
    
    for (var key in elementos) {
        if (!elementos[key]) {
            console.error('❌ No se encontró el elemento:', key);
        } else {
            console.log('✅ Elemento encontrado:', key);
        }
    }
    
    // Mostrar historias iniciales
    mostrarHistorias();
    
    console.log('✅ Blog cargado correctamente');
};