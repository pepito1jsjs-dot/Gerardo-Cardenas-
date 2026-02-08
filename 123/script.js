// =============== CONFIGURACIÓN SEGURA ================
// ⚠️ IMPORTANTE: La clave API NUNCA debe estar aquí
// El servidor (backend) maneja todas las APIs de forma segura
// Cambia esto si tu servidor está en un dominio diferente
const API_URL = 'http://localhost:3000';

// Elementos del DOM
const chatContainer = document.getElementById("chat-box");
const inputField = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");
const imageBtn = document.getElementById("image-btn");
const uploadBtn = document.getElementById("upload-btn");
const uploadImage = document.getElementById("upload-image");
const historyList = document.getElementById("history-list");
const newChatBtn = document.getElementById("new-chat-btn");
const searchInput = document.getElementById("search-input");
const menuImages = document.getElementById("menu-images");
const menuCodex = document.getElementById("menu-codex");
const menuProjects = document.getElementById("menu-projects");

// Elementos de modales
const settingsBtn = document.getElementById("settings-btn");
const profileBtn = document.getElementById("profile-btn");
const profileText = document.getElementById("profile-text");
const settingsModal = document.getElementById("settings-modal");
const profileModal = document.getElementById("profile-modal");
const loginModal = document.getElementById("login-modal");
const premiumModal = document.getElementById("premium-modal");
const googleLoginBtn = document.getElementById("google-login-btn");

// Elementos de Premium
const startTrialBtn = document.getElementById("start-trial-btn");
const buy15Btn = document.getElementById("buy-15-btn");
const buyMonthBtn = document.getElementById("buy-month-btn");
const premiumStatus = document.getElementById("premium-status");

// Elementos de configuración
const bgColorPicker = document.getElementById("bg-color-picker");
const resetColorsBtn = document.getElementById("reset-colors-btn");
const uploadBgBtn = document.getElementById("upload-bg-btn");
const removeBgBtn = document.getElementById("remove-bg-btn");
const settingsBgImage = document.getElementById("settings-bg-image");
const bgUrlInput = document.getElementById("bg-url-input");
const applyBgUrlBtn = document.getElementById("apply-bg-url-btn");
const soundToggle = document.getElementById("sound-toggle");

// Variables
let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
let userProfile = JSON.parse(localStorage.getItem("userProfile")) || null;
let userPreferences = JSON.parse(localStorage.getItem("userPreferences")) || {
    bgColor: "#0d0d0d",
    bgImage: null,
    bgUrl: "https://i.pinimg.com/736x/c4/ec/2d/c4ec2d9ebc2c7f70a6cb68e9082fdf04.jpg",
    soundEnabled: false
};

// Variables de Premium
let userSubscription = JSON.parse(localStorage.getItem("userSubscription")) || {
    isPremium: false,
    plan: null,           // 'trial', 'premium-15', 'premium-month'
    startDate: null,
    expiryDate: null
};

// Enfocar el input al cargar
inputField.focus();

// ============ MANEJO DE MODALES ============
function closeAllModals() {
    settingsModal.classList.remove("show");
    profileModal.classList.remove("show");
    loginModal.classList.remove("show");
    premiumModal.classList.remove("show");
}

document.querySelectorAll(".close").forEach(closeBtn => {
    closeBtn.addEventListener("click", closeAllModals);
});

window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal")) {
        closeAllModals();
    }
});

// Botón de configuración
settingsBtn.addEventListener("click", () => {
    closeAllModals();
    settingsModal.classList.add("show");
});

// Botón de perfil
profileBtn.addEventListener("click", () => {
    closeAllModals();
    if (userProfile) {
        profileModal.classList.add("show");
    } else {
        loginModal.classList.add("show");
    }
});

// ============ AUTENTICACIÓN CON GOOGLE ============
googleLoginBtn.addEventListener("click", () => {
    // Simular login con Google
    const mockUser = {
        id: "user_" + Math.random().toString(36).substr(2, 9),
        name: "Usuario Google",
        email: "usuario@gmail.com",
        photo: "https://via.placeholder.com/40"
    };
    
    userProfile = mockUser;
    localStorage.setItem("userProfile", JSON.stringify(userProfile));
    profileText.textContent = userProfile.name.split(" ")[0];
    
    closeAllModals();
    alert("¡Sesión iniciada con Google!");
});

// Cerrar sesión
function updateProfileModal() {
    const profileContent = document.getElementById("profile-content");
    const premiumBadge = userSubscription.isPremium ? `<span class="premium-tag">✨ ${userSubscription.plan === 'trial' ? 'PRUEBA' : 'PREMIUM'}</span>` : '';
    
    if (userProfile) {
        profileContent.innerHTML = `
            <div class="profile-info">
                <p><strong>Nombre:</strong> ${userProfile.name} ${premiumBadge}</p>
                <p><strong>Email:</strong> ${userProfile.email}</p>
                ${userSubscription.isPremium ? `<p class="premium-counter">Premium válido hasta: ${new Date(userSubscription.expiryDate).toLocaleDateString('es-ES')}</p>` : ''}
            </div>
            <button id="premium-profile-btn" class="logout-btn" style="background-color: #667eea; margin-bottom: 10px;">
                <i class="fas fa-crown"></i> ${userSubscription.isPremium ? 'Ver suscripción' : 'Actualizar a Premium'}
            </button>
            <button id="logout-btn" class="logout-btn">
                <i class="fas fa-sign-out-alt"></i> Cerrar sesión
            </button>
        `;
        
        document.getElementById("logout-btn").addEventListener("click", () => {
            userProfile = null;
            localStorage.removeItem("userProfile");
            profileText.textContent = "Inicia sesión";
            closeAllModals();
            alert("Sesión cerrada");
        });

        document.getElementById("premium-profile-btn").addEventListener("click", () => {
            closeAllModals();
            premiumModal.classList.add("show");
            updatePremiumStatus();
        });
    }
}

// ============ CONFIGURACIÓN ============
// Cargar preferencias al iniciar
function loadPreferences() {
    bgColorPicker.value = userPreferences.bgColor;
    soundToggle.checked = userPreferences.soundEnabled;
    applyBackgroundStyle();
}

// Guardar preferencias
function savePreferences() {
    localStorage.setItem("userPreferences", JSON.stringify(userPreferences));
}

// Aplicar estilos de fondo
function applyBackgroundStyle() {
    const chatMain = document.querySelector(".chat-main");
    chatMain.style.backgroundColor = userPreferences.bgColor;
    
    if (userPreferences.bgImage) {
        chatMain.style.backgroundImage = `url('${userPreferences.bgImage}')`;
    } else if (userPreferences.bgUrl) {
        chatMain.style.backgroundImage = `url('${userPreferences.bgUrl}')`;
    } else {
        chatMain.style.backgroundImage = "none";
    }
}

// Cambiar color de fondo
bgColorPicker.addEventListener("change", (e) => {
    userPreferences.bgColor = e.target.value;
    savePreferences();
    applyBackgroundStyle();
});

// Restaurar colores por defecto
resetColorsBtn.addEventListener("click", () => {
    userPreferences.bgColor = "#0d0d0d";
    userPreferences.bgImage = null;
    userPreferences.bgUrl = "https://i.pinimg.com/736x/c4/ec/2d/c4ec2d9ebc2c7f70a6cb68e9082fdf04.jpg";
    bgColorPicker.value = "#0d0d0d";
    savePreferences();
    loadPreferences();
});

// Cargar imagen de fondo
uploadBgBtn.addEventListener("click", () => {
    settingsBgImage.click();
});

settingsBgImage.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        userPreferences.bgImage = event.target.result;
        userPreferences.bgUrl = null;
        savePreferences();
        applyBackgroundStyle();
    };
    reader.readAsDataURL(file);
});

// Eliminar imagen de fondo
removeBgBtn.addEventListener("click", () => {
    userPreferences.bgImage = null;
    userPreferences.bgUrl = null;
    savePreferences();
    applyBackgroundStyle();
});

// Aplicar URL de fondo
applyBgUrlBtn.addEventListener("click", () => {
    const url = bgUrlInput.value.trim();
    if (url) {
        userPreferences.bgUrl = url;
        userPreferences.bgImage = null;
        savePreferences();
        applyBackgroundStyle();
    } else {
        alert("Por favor ingresa una URL válida");
    }
});

// Botones rápidos de fondo
document.querySelectorAll(".quick-bg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const url = btn.getAttribute("data-url");
        bgUrlInput.value = url;
        userPreferences.bgUrl = url;
        userPreferences.bgImage = null;
        savePreferences();
        applyBackgroundStyle();
    });
});

// Sonidos
soundToggle.addEventListener("change", (e) => {
    userPreferences.soundEnabled = e.target.checked;
    savePreferences();
});

// ============ HISTORIAL Y CHAT ============
function loadHistory() {
    historyList.innerHTML = "";
    chatHistory.forEach((chat, index) => {
        const li = document.createElement("li");
        li.textContent = chat.title;
        li.classList.add("history-item");
        li.addEventListener("click", () => {
            loadChat(index);
        });
        historyList.appendChild(li);
    });
}

newChatBtn.addEventListener("click", () => {
    chatContainer.innerHTML = "";
    inputField.value = "";
    inputField.focus();
});

searchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const items = historyList.querySelectorAll(".history-item");
    items.forEach(item => {
        if (item.textContent.toLowerCase().includes(query)) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
});

menuImages.addEventListener("click", () => {
    addMessage("🎨 Generador de Imágenes: Describe la imagen que deseas crear en el chat y haz clic en el botón de imagen", "bot");
});

menuCodex.addEventListener("click", () => {
    addMessage("💻 Codex - Genera y explica código con IA", "bot");
});

menuProjects.addEventListener("click", () => {
    addMessage("📁 Proyectos - Organiza tus conversaciones largas aquí", "bot");
});

function typeMessage(element, text, sender) {
    element.innerText = "";
    element.classList.add("message", sender);
    chatContainer.appendChild(element);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    let i = 0;
    const interval = setInterval(() => {
        element.innerText += text.charAt(i);
        i++;
        chatContainer.scrollTop = chatContainer.scrollHeight;
        if (i >= text.length) clearInterval(interval);
    }, 15);
}

function addMessage(message, sender) {
    const msgDiv = document.createElement("div");
    typeMessage(msgDiv, message, sender);

    if (sender === "user") {
        const shortTitle = message.substring(0, 30) + (message.length > 30 ? "..." : "");
        const newChat = {
            title: shortTitle,
            messages: [{ role: "user", content: message }]
        };
        chatHistory.unshift(newChat);
        localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
        loadHistory();
    }
}

function loadChat(index) {
    chatContainer.innerHTML = "";
    const chat = chatHistory[index];
    chat.messages.forEach(msg => {
        const sender = msg.role === "user" ? "user" : "bot";
        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message", sender);
        msgDiv.innerText = msg.content;
        chatContainer.appendChild(msgDiv);
    });
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// ============ GENERACIÓN DE IMÁGENES ============
async function generateImage(prompt) {
    addMessage(`📸 Generando imágenes: "${prompt}"`, "user");

    const tempMsg = document.createElement("div");
    tempMsg.classList.add("message", "bot");
    tempMsg.innerText = "🎨 Creando 2 imágenes en alta calidad (puede tomar 30-60 segundos)...";
    chatContainer.appendChild(tempMsg);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    try {
        // Llamar al servidor seguro (backend) con parámetros mejorados
        const response = await fetch(`${API_URL}/api/generate-image`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                prompt: prompt,
                n: 2,              // Generar 2 imágenes
                quality: "hd",     // Alta calidad
                size: "1024x1024"  // Tamaño máximo
            })
        });

        const data = await response.json();
        tempMsg.remove();

        if (!response.ok) {
            addMessage(`❌ Error al generar imagen: ${data.error || 'Error desconocido'}`, "bot");
            console.error(data);
            return;
        }

        if (!data.data || !data.data.length) {
            addMessage("❌ No se pudo generar las imágenes.", "bot");
            return;
        }

        // Mostrar todas las imágenes generadas
        data.data.forEach((image, index) => {
            const imgMsg = document.createElement("div");
            imgMsg.classList.add("message", "bot");
            imgMsg.innerHTML = `
                <div style="text-align: center;">
                    <p style="font-weight: bold; margin-bottom: 10px;">Imagen ${index + 1} de ${data.data.length}</p>
                    <img src="${image.url}" alt="Imagen generada: ${prompt}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.2);">
                    <div style="margin-top: 10px;">
                        <a href="${image.url}" target="_blank" style="color: #007bff; text-decoration: none;">Abrir en nueva pestaña</a>
                    </div>
                </div>
            `;
            chatContainer.appendChild(imgMsg);
        });
        
        chatContainer.scrollTop = chatContainer.scrollHeight;

    } catch (error) {
        tempMsg.remove();
        addMessage("❌ Error al conectar con el servidor. Asegúrate de que está ejecutándose.", "bot");
        console.error(error);
    }
}

imageBtn.addEventListener("click", () => {
    const prompt = inputField.value.trim();
    if (!prompt) {
        alert("Por favor describe la imagen que deseas generar");
        return;
    }
    generateImage(prompt);
    inputField.value = "";
    inputField.focus();
});

// ============ SUBIDA DE IMÁGENES ============
uploadBtn.addEventListener("click", () => {
    uploadImage.click();
});

uploadImage.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Por favor selecciona un archivo de imagen válido");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const imageUrl = event.target.result;
        
        const imgMsg = document.createElement("div");
        imgMsg.classList.add("message", "user");
        imgMsg.innerHTML = `<img src="${imageUrl}" alt="Imagen subida">`;
        chatContainer.appendChild(imgMsg);
        chatContainer.scrollTop = chatContainer.scrollHeight;

        addMessage(`📸 Imagen subida: ${file.name}`, "user");
    };
    reader.readAsDataURL(file);

    uploadImage.value = "";
});

// Pegar imágenes
inputField.addEventListener("paste", (e) => {
    const items = e.clipboardData.items;
    
    for (let item of items) {
        if (item.type.indexOf("image") !== -1) {
            e.preventDefault();
            const file = item.getAsFile();
            
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target.result;
                
                const imgMsg = document.createElement("div");
                imgMsg.classList.add("message", "user");
                imgMsg.innerHTML = `<img src="${imageUrl}" alt="Imagen pegada">`;
                chatContainer.appendChild(imgMsg);
                chatContainer.scrollTop = chatContainer.scrollHeight;

                addMessage("📸 Imagen pegada desde el clipboard", "user");
            };
            reader.readAsDataURL(file);
        }
    }
});

// ============ CHAT CON IA ============
async function askOpenAI(question) {
    addMessage(question, "user");

    const tempMsg = document.createElement("div");
    tempMsg.classList.add("message", "bot");
    tempMsg.innerText = "Analizando tu pregunta...";
    chatContainer.appendChild(tempMsg);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    try {
        // Llamar al servidor seguro (backend)
        const response = await fetch(`${API_URL}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: "system",
                        content: "Eres un asistente inteligente y útil. Responde claro y educado."
                    },
                    {
                        role: "user",
                        content: question
                    }
                ]
            })
        });

        const data = await response.json();
        tempMsg.remove();

        if (!response.ok) {
            addMessage(`❌ Error: ${data.error || 'Error desconocido'}`, "bot");
            console.error(data);
            return;
        }

        if (!data.choices || !data.choices.length) {
            addMessage("❌ Error en la respuesta del servidor.", "bot");
            console.error(data);
            return;
        }

        const answer = data.choices[0].message.content;
        addMessage(answer, "bot");

    } catch (error) {
        tempMsg.remove();
        addMessage("❌ Error al conectar con el servidor. Asegúrate de que está ejecutándose en puerto 3000.", "bot");
        console.error(error);
    }
}

function sendMessage() {
    const question = inputField.value.trim();
    if (!question) return;

    askOpenAI(question);
    inputField.value = "";
    inputField.focus();
}

sendBtn.addEventListener("click", sendMessage);

inputField.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }
});

// ============ INICIALIZACIÓN ============
loadHistory();
loadPreferences();
updateProfileModal();

// ============ PWA - INSTALAR COMO APP ============
let deferredPrompt;
const installAppBtn = document.getElementById("install-app-btn");

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    installAppBtn.style.display = "block";
});

installAppBtn.addEventListener("change", async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`📱 Usuario responde: ${outcome}`);
        deferredPrompt = null;
    }
});

// Detectar si ya está instalada
window.addEventListener("appinstalled", () => {
    console.log("✅ App instalada con éxito");
    installAppBtn.checked = true;
});

// Detectar si se ejecuta como app
if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log("📱 Ejecutándose como app");
}

// ============ NOTIFICACIONES PUSH ============
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

requestNotificationPermission();
// ============ SISTEMA DE SUSCRIPCIÓN PREMIUM ============

function isPremiumActive() {
    if (!userSubscription.isPremium) return false;
    
    const now = new Date();
    const expiry = new Date(userSubscription.expiryDate);
    
    if (now > expiry) {
        // La suscripción expiró
        userSubscription.isPremium = false;
        userSubscription.plan = null;
        localStorage.setItem("userSubscription", JSON.stringify(userSubscription));
        updateProfileModal();
        return false;
    }
    
    return true;
}

function getRemainingDays() {
    if (!userSubscription.isPremium) return 0;
    
    const now = new Date();
    const expiry = new Date(userSubscription.expiryDate);
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
}

function activateSubscription(planType) {
    const now = new Date();
    let expiryDate;
    
    if (planType === 'trial') {
        // 15 días gratis
        expiryDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    } else if (planType === 'premium-15') {
        // 15 días por $69
        expiryDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    } else if (planType === 'premium-month') {
        // 30 días por $159
        expiryDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
    
    userSubscription = {
        isPremium: true,
        plan: planType,
        startDate: now.toISOString(),
        expiryDate: expiryDate.toISOString()
    };
    
    localStorage.setItem("userSubscription", JSON.stringify(userSubscription));
    updateProfileModal();
    updatePremiumStatus();
}

function updatePremiumStatus() {
    if (userSubscription.isPremium && isPremiumActive()) {
        const remainingDays = getRemainingDays();
        const planText = {
            'trial': `🎉 Prueba GRATIS - ${remainingDays} días restantes`,
            'premium-15': `⭐ Premium - ${remainingDays} días restantes`,
            'premium-month': `👑 Premium Mensual - ${remainingDays} días restantes`
        };
        
        premiumStatus.innerHTML = `
            <p>${planText[userSubscription.plan]}</p>
            <button id="cancel-premium-btn" class="btn-plan" style="background-color: rgba(255,255,255,0.2); margin-top: 10px;">Cancelar suscripción</button>
        `;
        
        premiumStatus.classList.add("active");
        
        document.getElementById("cancel-premium-btn").addEventListener("click", () => {
            if (confirm("¿Estás seguro de que deseas cancelar tu suscripción premium?")) {
                userSubscription = {
                    isPremium: false,
                    plan: null,
                    startDate: null,
                    expiryDate: null
                };
                localStorage.setItem("userSubscription", JSON.stringify(userSubscription));
                closeAllModals();
                updateProfileModal();
                alert("Suscripción premium cancelada");
            }
        });
    } else {
        premiumStatus.innerHTML = `
            <p>✨ Desbloquea todas las funciones y genera imágenes ilimitadas</p>
        `;
        premiumStatus.classList.remove("active");
    }
}

// Event listeners para Premium
startTrialBtn?.addEventListener("click", () => {
    if (userProfile) {
        activateSubscription('trial');
        updatePremiumStatus();
        alert("¡Bienvenido a tu prueba de 15 días gratis de Premium! 🎉");
    } else {
        alert("Por favor inicia sesión primero");
        closeAllModals();
        loginModal.classList.add("show");
    }
});

buy15Btn?.addEventListener("click", async () => {
    if (userProfile) {
        await redirectToMercadoPago('premium-15');
    } else {
        alert("Por favor inicia sesión primero");
        closeAllModals();
        loginModal.classList.add("show");
    }
});

buyMonthBtn?.addEventListener("click", async () => {
    if (userProfile) {
        await redirectToMercadoPago('premium-month');
    } else {
        alert("Por favor inicia sesión primero");
        closeAllModals();
        loginModal.classList.add("show");
    }
});

// Botón para abrir modal de premium
const premiumBtnInMenu = document.createElement("button");
premiumBtnInMenu.className = "menu-item";
premiumBtnInMenu.id = "menu-premium";
premiumBtnInMenu.innerHTML = `
    <i class="fas fa-crown"></i>
    <span class="menu-text">Premium</span>
`;
premiumBtnInMenu.addEventListener("click", () => {
    premiumModal.classList.add("show");
    updatePremiumStatus();
});

// Agregar botón de premium al menú sidebar
document.querySelector(".sidebar-menu").appendChild(premiumBtnInMenu);

// Verificar y mostrar estado de premium au iniciar
updatePremiumStatus();
checkAndUpdatePremiumUI();

function checkAndUpdatePremiumUI() {
    if (userSubscription.isPremium && isPremiumActive()) {
        const remainingDays = getRemainingDays();
        if (remainingDays > 0) {
            // Actualizar UI para mostrar estado premium
            console.log(`✨ Usuario Premium activo - ${remainingDays} días restantes`);
        }
    }
}

// ============ INTEGRACIÓN MERCADO PAGO ============
async function redirectToMercadoPago(planType) {
    try {
        // Mostrar loading
        const button = event.target;
        const originalText = button.innerText;
        button.innerText = '⏳ Procesando...';
        button.disabled = true;

        // Crear preferencia en el servidor
        const response = await fetch(`${API_URL}/api/create-mercado-pago-preference`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                planType: planType,
                userId: userProfile.id || 'user_' + Math.random().toString(36).substr(2, 9),
                userEmail: userProfile.email || 'usuario@example.com'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert('❌ Error: ' + (data.error || 'No se pudo crear la preferencia de pago'));
            button.innerText = originalText;
            button.disabled = false;
            return;
        }

        // Redirigir a Mercado Pago
        if (data.initPoint) {
            // En producción, usar initPoint
            window.location.href = data.initPoint;
        } else if (data.sandboxInitPoint) {
            // En desarrollo/testing, usar sandboxInitPoint
            window.location.href = data.sandboxInitPoint;
        } else {
            alert('❌ Error: No se obtuvo el enlace de pago');
            button.innerText = originalText;
            button.disabled = false;
        }

    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al procesar el pago: ' + error.message);
        button.innerText = originalText;
        button.disabled = false;
    }
}

// Verificar estado de premium cada minuto
setInterval(() => {
    if (userSubscription.isPremium && !isPremiumActive()) {
        alert("Tu suscripción premium ha expirado. Renávala para continuar disfrutando de todos los beneficios.");
        updatePremiumStatus();
    }
}, 60000);