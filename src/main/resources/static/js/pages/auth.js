const AuthPage = {

  // ══════════════════ LOGIN ══════════════════
  renderLogin() {
    document.getElementById('pageContent').innerHTML = `
      <div class="auth-page"><div class="auth-card">
        <div style="font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:500;letter-spacing:3px;text-transform:uppercase;text-align:center;margin-bottom:8px">
          Maxi Hair <em style="color:var(--gold);font-style:italic;font-weight:600">Style</em>
        </div>
        <h2>Bienvenida</h2>
        <p class="sub">Ingresa a tu cuenta para continuar</p>
        <form onsubmit="AuthPage.doLogin(event)">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" type="email" id="loginEmail" placeholder="tu@email.com" required>
          </div>
          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <input class="form-input" type="password" id="loginPass" placeholder="••••••" required>
          </div>
          <button type="submit" class="btn-primary btn-block" id="loginBtn">ingresar</button>
          <p id="loginErr" style="color:var(--danger);font-size:12px;text-align:center;margin-top:12px;display:none"></p>
        </form>
        <div style="text-align:center;margin-top:16px">
          <a onclick="navigateTo('forgotPassword')" style="font-size:12px;color:var(--gold);cursor:pointer;letter-spacing:.3px">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <div class="auth-switch">¿No tienes cuenta? <a onclick="navigateTo('register')">Regístrate</a></div>
      </div></div>`;
  },

  async doLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('loginBtn');
    const err = document.getElementById('loginErr');
    btn.disabled = true; btn.textContent = 'ingresando...'; err.style.display = 'none';
    try {
      const d = await AuthService.login(
        document.getElementById('loginEmail').value,
        document.getElementById('loginPass').value
      );
      localStorage.setItem('token', d.token);
      localStorage.setItem('user', JSON.stringify(d));
      showToast('¡Bienvenida!');
      updateNavAuth();
      navigateTo('home');
    } catch (ex) {
      err.textContent = ex.message; err.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'ingresar';
    }
  },

  // ══════════════════ REGISTER ══════════════════
  renderRegister() {
    document.getElementById('pageContent').innerHTML = `
      <div class="auth-page"><div class="auth-card">
        <div style="font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:500;letter-spacing:3px;text-transform:uppercase;text-align:center;margin-bottom:8px">
          Maxi Hair <em style="color:var(--gold);font-style:italic;font-weight:600">Style</em>
        </div>
        <h2>Crear cuenta</h2>
        <p class="sub">Únete y reserva tu primera cita</p>
        <form onsubmit="AuthPage.doRegister(event)">
          <div class="form-row">
            <div class="form-group"><label class="form-label">Nombre</label><input class="form-input" id="regNom" required></div>
            <div class="form-group"><label class="form-label">Apellido</label><input class="form-input" id="regApe" required></div>
          </div>
          <div class="form-group"><label class="form-label">Email</label><input class="form-input" type="email" id="regEmail" required></div>
          <div class="form-group"><label class="form-label">Teléfono</label><input class="form-input" id="regTel" placeholder="999 999 999"></div>
          <div class="form-group"><label class="form-label">Contraseña</label><input class="form-input" type="password" id="regPass" minlength="6" required></div>
          <button type="submit" class="btn-primary btn-block" id="regBtn">crear cuenta</button>
          <p id="regErr" style="color:var(--danger);font-size:12px;text-align:center;margin-top:12px;display:none"></p>
        </form>
        <div class="auth-switch">¿Ya tienes cuenta? <a onclick="navigateTo('login')">Inicia sesión</a></div>
      </div></div>`;
  },

  async doRegister(e) {
    e.preventDefault();
    const btn = document.getElementById('regBtn');
    const err = document.getElementById('regErr');
    btn.disabled = true; btn.textContent = 'creando...'; err.style.display = 'none';
    try {
      const d = await AuthService.register({
        nombre: document.getElementById('regNom').value,
        apellido: document.getElementById('regApe').value,
        email: document.getElementById('regEmail').value,
        telefono: document.getElementById('regTel').value,
        password: document.getElementById('regPass').value
      });
      localStorage.setItem('token', d.token);
      localStorage.setItem('user', JSON.stringify(d));
      showToast('¡Cuenta creada!');
      updateNavAuth();
      navigateTo('home');
    } catch (ex) {
      err.textContent = ex.message; err.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'crear cuenta';
    }
  },

  // ══════════════════ FORGOT PASSWORD — STEP 1: Email ══════════════════
  renderForgotPassword() {
    document.getElementById('pageContent').innerHTML = `
      <div class="auth-page"><div class="auth-card">
        <div style="text-align:center;margin-bottom:24px">
          <i class="fas fa-lock" style="font-size:36px;color:var(--gold)"></i>
        </div>
        <h2>Recuperar contraseña</h2>
        <p class="sub">Ingresa tu email y te enviaremos un código de verificación</p>
        <form onsubmit="AuthPage.doForgot(event)">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" type="email" id="forgotEmail" placeholder="tu@email.com" required>
          </div>
          <button type="submit" class="btn-primary btn-block" id="forgotBtn">enviar código</button>
          <p id="forgotMsg" style="font-size:12px;text-align:center;margin-top:12px;display:none"></p>
        </form>
        <div class="auth-switch"><a onclick="navigateTo('login')">← Volver al login</a></div>
      </div></div>`;
  },

  async doForgot(e) {
    e.preventDefault();
    const btn = document.getElementById('forgotBtn');
    const msg = document.getElementById('forgotMsg');
    const email = document.getElementById('forgotEmail').value;
    btn.disabled = true; btn.textContent = 'enviando...'; msg.style.display = 'none';
    try {
      const r = await AuthService.forgotPassword(email);
      msg.style.color = 'var(--gold)';
      msg.textContent = r.message || 'Código enviado a tu email';
      msg.style.display = 'block';
      // Save email and go to verify step after 1.5s
      AuthPage._resetEmail = email;
      setTimeout(() => navigateTo('verifyCode'), 1500);
    } catch (ex) {
      msg.style.color = 'var(--danger)';
      msg.textContent = ex.message;
      msg.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'enviar código';
    }
  },

  // ══════════════════ VERIFY CODE — STEP 2 ══════════════════
  _resetEmail: '',
  renderVerifyCode() {
    const email = AuthPage._resetEmail;
    if (!email) { navigateTo('forgotPassword'); return; }
    document.getElementById('pageContent').innerHTML = `
      <div class="auth-page"><div class="auth-card">
        <div style="text-align:center;margin-bottom:24px">
          <i class="fas fa-envelope-open-text" style="font-size:36px;color:var(--gold)"></i>
        </div>
        <h2>Verificar código</h2>
        <p class="sub">Ingresa el código de 6 dígitos enviado a<br><strong style="color:var(--t1)">${H.esc(email)}</strong></p>
        <form onsubmit="AuthPage.doVerify(event)">
          <div class="form-group">
            <label class="form-label">Código de verificación</label>
            <div style="display:flex;gap:8px;justify-content:center" id="codeInputs">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,0)" onkeydown="AuthPage.onDigitKey(event,0)">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,1)" onkeydown="AuthPage.onDigitKey(event,1)">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,2)" onkeydown="AuthPage.onDigitKey(event,2)">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,3)" onkeydown="AuthPage.onDigitKey(event,3)">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,4)" onkeydown="AuthPage.onDigitKey(event,4)">
              <input class="form-input code-digit" type="text" maxlength="1" style="width:48px;height:56px;text-align:center;font-size:22px;font-weight:600;font-family:monospace;letter-spacing:0" oninput="AuthPage.onDigit(this,5)" onkeydown="AuthPage.onDigitKey(event,5)">
            </div>
          </div>
          <button type="submit" class="btn-primary btn-block" id="verifyBtn">verificar código</button>
          <p id="verifyMsg" style="font-size:12px;text-align:center;margin-top:12px;display:none"></p>
        </form>
        <div style="text-align:center;margin-top:16px">
          <a onclick="AuthPage.resendCode()" style="font-size:12px;color:var(--gold);cursor:pointer" id="resendLink">
            ¿No recibiste el código? Reenviar
          </a>
        </div>
        <div class="auth-switch"><a onclick="navigateTo('forgotPassword')">← Cambiar email</a></div>
      </div></div>`;
    // Focus first input
    document.querySelector('.code-digit')?.focus();
  },

  onDigit(input, idx) {
    input.value = input.value.replace(/\D/g, '');
    if (input.value && idx < 5) {
      document.querySelectorAll('.code-digit')[idx + 1]?.focus();
    }
  },

  onDigitKey(e, idx) {
    if (e.key === 'Backspace' && !e.target.value && idx > 0) {
      document.querySelectorAll('.code-digit')[idx - 1]?.focus();
    }
  },

  getCode() {
    return [...document.querySelectorAll('.code-digit')].map(i => i.value).join('');
  },

  async doVerify(e) {
    e.preventDefault();
    const code = AuthPage.getCode();
    if (code.length !== 6) { showToast('Ingresa los 6 dígitos', true); return; }
    const btn = document.getElementById('verifyBtn');
    const msg = document.getElementById('verifyMsg');
    btn.disabled = true; btn.textContent = 'verificando...'; msg.style.display = 'none';
    try {
      const r = await AuthService.verifyCode(AuthPage._resetEmail, code);
      if (r.success) {
        AuthPage._resetCode = code;
        showToast('Código verificado');
        navigateTo('newPassword');
      } else {
        msg.style.color = 'var(--danger)';
        msg.textContent = r.message;
        msg.style.display = 'block';
      }
    } catch (ex) {
      msg.style.color = 'var(--danger)';
      msg.textContent = ex.message;
      msg.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'verificar código';
    }
  },

  async resendCode() {
    const link = document.getElementById('resendLink');
    link.textContent = 'Enviando...';
    link.style.pointerEvents = 'none';
    try {
      await AuthService.forgotPassword(AuthPage._resetEmail);
      link.textContent = '✓ Código reenviado';
      link.style.color = 'var(--success)';
      setTimeout(() => {
        link.textContent = '¿No recibiste el código? Reenviar';
        link.style.color = 'var(--gold)';
        link.style.pointerEvents = 'auto';
      }, 30000); // 30s cooldown
    } catch (ex) {
      link.textContent = ex.message;
      link.style.color = 'var(--danger)';
    }
  },

  // ══════════════════ NEW PASSWORD — STEP 3 ══════════════════
  _resetCode: '',
  renderNewPassword() {
    if (!AuthPage._resetEmail || !AuthPage._resetCode) { navigateTo('forgotPassword'); return; }
    document.getElementById('pageContent').innerHTML = `
      <div class="auth-page"><div class="auth-card">
        <div style="text-align:center;margin-bottom:24px">
          <i class="fas fa-key" style="font-size:36px;color:var(--gold)"></i>
        </div>
        <h2>Nueva contraseña</h2>
        <p class="sub">Crea tu nueva contraseña</p>
        <form onsubmit="AuthPage.doReset(event)">
          <div class="form-group">
            <label class="form-label">Nueva contraseña</label>
            <input class="form-input" type="password" id="newPass" minlength="6" placeholder="Mínimo 6 caracteres" required>
          </div>
          <div class="form-group">
            <label class="form-label">Confirmar contraseña</label>
            <input class="form-input" type="password" id="newPassConfirm" minlength="6" placeholder="Repite tu contraseña" required>
          </div>
          <button type="submit" class="btn-gold btn-block" id="resetBtn">cambiar contraseña</button>
          <p id="resetMsg" style="font-size:12px;text-align:center;margin-top:12px;display:none"></p>
        </form>
      </div></div>`;
  },

  async doReset(e) {
    e.preventDefault();
    const pass = document.getElementById('newPass').value;
    const confirm = document.getElementById('newPassConfirm').value;
    const msg = document.getElementById('resetMsg');

    if (pass !== confirm) {
      msg.style.color = 'var(--danger)';
      msg.textContent = 'Las contraseñas no coinciden';
      msg.style.display = 'block';
      return;
    }

    const btn = document.getElementById('resetBtn');
    btn.disabled = true; btn.textContent = 'cambiando...'; msg.style.display = 'none';
    try {
      const r = await AuthService.resetPassword(AuthPage._resetEmail, AuthPage._resetCode, pass);
      if (r.success) {
        showToast('¡Contraseña actualizada!');
        AuthPage._resetEmail = '';
        AuthPage._resetCode = '';
        navigateTo('login');
      } else {
        msg.style.color = 'var(--danger)';
        msg.textContent = r.message;
        msg.style.display = 'block';
      }
    } catch (ex) {
      msg.style.color = 'var(--danger)';
      msg.textContent = ex.message;
      msg.style.display = 'block';
    } finally {
      btn.disabled = false; btn.textContent = 'cambiar contraseña';
    }
  }
};
